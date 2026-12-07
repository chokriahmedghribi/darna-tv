package tn.darna.tv;

import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** الجسر بين واجهة HTML ونظام أندرويد (يُستدعى من JavaScript باسم Android). */
public class Bridge {
    private final MainActivity act;
    private final Map<String, String> imgCache = new HashMap<>();

    Bridge(MainActivity a) { act = a; }

    /** قائمة التطبيقات القابلة للفتح مع صورها (بانر التلفاز أو الأيقونة) */
    @JavascriptInterface
    public String getApps() {
        PackageManager pm = act.getPackageManager();
        Map<String, ResolveInfo> found = new LinkedHashMap<>();
        collect(pm, Intent.CATEGORY_LEANBACK_LAUNCHER, found);
        collect(pm, Intent.CATEGORY_LAUNCHER, found);
        JSONArray out = new JSONArray();
        for (ResolveInfo ri : found.values()) {
            try {
                ActivityInfo ai = ri.activityInfo;
                if (ai.packageName.equals(act.getPackageName())) continue;
                JSONObject o = new JSONObject();
                o.put("pkg", ai.packageName);
                o.put("label", String.valueOf(ri.loadLabel(pm)));
                Drawable banner = ai.loadBanner(pm);
                if (banner == null) banner = ai.applicationInfo.loadBanner(pm);
                if (banner != null) o.put("banner", image(ai.packageName + ":b", banner, 320, 180));
                else o.put("icon", image(ai.packageName + ":i", ri.loadIcon(pm), 144, 144));
                out.put(o);
            } catch (Exception ignored) { }
        }
        return out.toString();
    }

    private void collect(PackageManager pm, String category, Map<String, ResolveInfo> into) {
        Intent i = new Intent(Intent.ACTION_MAIN).addCategory(category);
        List<ResolveInfo> list = pm.queryIntentActivities(i, 0);
        for (ResolveInfo ri : list) {
            if (!into.containsKey(ri.activityInfo.packageName)) into.put(ri.activityInfo.packageName, ri);
        }
    }

    private String image(String key, Drawable d, int w, int h) {
        String c = imgCache.get(key);
        if (c != null) return c;
        Bitmap bmp;
        if (d instanceof BitmapDrawable && ((BitmapDrawable) d).getBitmap() != null) {
            bmp = Bitmap.createScaledBitmap(((BitmapDrawable) d).getBitmap(), w, h, true);
        } else {
            bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
            Canvas cv = new Canvas(bmp);
            d.setBounds(0, 0, w, h);
            d.draw(cv);
        }
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        bmp.compress(Bitmap.CompressFormat.PNG, 100, bos);
        String s = "data:image/png;base64," + Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
        imgCache.put(key, s);
        return s;
    }

    /** فتح تطبيق */
    @JavascriptInterface
    public void launch(final String pkg) {
        act.runOnUiThread(() -> {
            PackageManager pm = act.getPackageManager();
            Intent i = pm.getLeanbackLaunchIntentForPackage(pkg);
            if (i == null) i = pm.getLaunchIntentForPackage(pkg);
            if (i != null) {
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                try { act.startActivity(i); } catch (Exception ignored) { }
            }
        });
    }

    /** فتح إعدادات نظام التلفاز */
    @JavascriptInterface
    public void openSystemSettings() {
        act.runOnUiThread(() -> {
            try {
                act.startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } catch (Exception e) {
                try { act.startActivity(new Intent("android.settings.SETTINGS").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { }
            }
        });
    }

    /** عنوان صفحة إرسال الرسائل من الهاتف */
    @JavascriptInterface
    public String getServerUrl() {
        String ip = localIp();
        int port = MessageServer.port;
        return (ip == null || port <= 0) ? "" : "http://" + ip + ":" + port;
    }

    static String localIp() {
        try {
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InetAddress a : Collections.list(ni.getInetAddresses())) {
                    if (a instanceof Inet4Address && !a.isLoopbackAddress()) return a.getHostAddress();
                }
            }
        } catch (Exception ignored) { }
        return null;
    }
}
