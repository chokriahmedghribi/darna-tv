package tn.darna.tv;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

/**
 * خادم صغير داخل الشبكة المنزلية:
 *   GET  /     → صفحة الهاتف لكتابة رسالة
 *   POST /msg  → {"text": "...", "from": "..."} تظهر على التلفاز
 */
public class MessageServer extends Thread {
    static volatile int port = -1;
    private final MainActivity act;
    private ServerSocket ss;
    private volatile boolean running = true;

    MessageServer(MainActivity a) { act = a; setDaemon(true); setName("darna-msg"); }

    @Override
    public void run() {
        for (int p = 8080; p <= 8090 && ss == null; p++) {
            try { ss = new ServerSocket(p); port = p; } catch (Exception ignored) { }
        }
        if (ss == null) return;
        while (running) {
            try {
                final Socket s = ss.accept();
                new Thread(() -> handle(s)).start();
            } catch (Exception e) {
                if (!running) break;
            }
        }
    }

    void shutdown() {
        running = false;
        try { if (ss != null) ss.close(); } catch (Exception ignored) { }
    }

    private void handle(Socket s) {
        try {
            s.setSoTimeout(5000);
            InputStream in = new BufferedInputStream(s.getInputStream());
            String reqLine = line(in);
            if (reqLine == null) { s.close(); return; }
            int len = 0;
            String h;
            while ((h = line(in)) != null && !h.isEmpty()) {
                if (h.toLowerCase().startsWith("content-length:")) {
                    try { len = Integer.parseInt(h.substring(15).trim()); } catch (Exception ignored) { }
                }
            }
            String[] parts = reqLine.split(" ");
            String method = parts[0], path = parts.length > 1 ? parts[1] : "/";
            OutputStream out = s.getOutputStream();

            if ("GET".equals(method) && (path.equals("/") || path.startsWith("/?"))) {
                byte[] page = readAll(act.getAssets().open("www/phone.html"));
                send(out, 200, "text/html; charset=utf-8", page);
            } else if ("POST".equals(method) && path.equals("/msg") && len > 0 && len <= 4096) {
                byte[] body = new byte[len];
                int r = 0;
                while (r < len) { int n = in.read(body, r, len - r); if (n < 0) break; r += n; }
                JSONObject src = new JSONObject(new String(body, 0, r, StandardCharsets.UTF_8));
                String text = src.optString("text", "").trim();
                if (text.isEmpty()) { send(out, 400, "application/json", "{\"ok\":false}".getBytes()); }
                else {
                    JSONObject clean = new JSONObject();
                    clean.put("text", text.length() > 200 ? text.substring(0, 200) : text);
                    String from = src.optString("from", "").trim();
                    clean.put("from", from.length() > 30 ? from.substring(0, 30) : from);
                    act.deliverMessage(clean.toString());
                    send(out, 200, "application/json", "{\"ok\":true}".getBytes());
                }
            } else {
                send(out, 404, "text/plain", "Not found".getBytes());
            }
            s.close();
        } catch (Exception e) {
            try { s.close(); } catch (Exception ignored) { }
        }
    }

    private static String line(InputStream in) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        int c, n = 0;
        while ((c = in.read()) != -1) {
            if (c == '\n') break;
            if (c != '\r') b.write(c);
            if (++n > 8192) break;
        }
        if (c == -1 && b.size() == 0) return null;
        return b.toString("UTF-8");
    }

    private static byte[] readAll(InputStream in) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        in.close();
        return b.toByteArray();
    }

    private static void send(OutputStream out, int code, String type, byte[] body) throws Exception {
        String head = "HTTP/1.1 " + code + (code == 200 ? " OK" : code == 400 ? " Bad Request" : " Not Found") + "\r\n" +
                "Content-Type: " + type + "\r\nContent-Length: " + body.length + "\r\nConnection: close\r\n\r\n";
        out.write(head.getBytes(StandardCharsets.UTF_8));
        out.write(body);
        out.flush();
    }
}
