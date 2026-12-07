package tn.darna.tv;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.InputStream;

/**
 * دارنا — الشاشة الرئيسية للتلفاز.
 * الواجهة صفحة HTML داخل assets/www تُعرض في WebView على أصل https ثابت،
 * ويتواصل معها جسر Bridge لفتح التطبيقات واستقبال رسائل الهاتف.
 */
public class MainActivity extends Activity {

    static final String HOST = "darna.local";
    static final String START = "https://" + HOST + "/www/index.html";

    private WebView web;
    private MessageServer server;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#07132A"));
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);

        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setAllowFileAccess(false);
        ws.setCacheMode(WebSettings.LOAD_DEFAULT);
        ws.setTextZoom(100);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);

        web.addJavascriptInterface(new Bridge(this), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                if (!HOST.equals(req.getUrl().getHost())) return null;
                return asset(req.getUrl().getPath());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !HOST.equals(req.getUrl().getHost());
            }
        });

        setContentView(web);
        hideBars();
        web.loadUrl(START);
        web.requestFocus();

        server = new MessageServer(this);
        server.start();
    }

    /** يقدّم ملفات assets على https://darna.local/… */
    WebResourceResponse asset(String path) {
        if (path == null || path.contains("..")) return null;
        String p = path.startsWith("/") ? path.substring(1) : path;
        try {
            InputStream in = getAssets().open(p);
            WebResourceResponse r = new WebResourceResponse(mime(p), "utf-8", in);
            java.util.Map<String, String> h = new java.util.HashMap<>();
            h.put("Access-Control-Allow-Origin", "*");
            r.setResponseHeaders(h);
            return r;
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
        }
    }

    static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    /** رسالة وصلت من الهاتف → نمرّرها للواجهة */
    void deliverMessage(final String json) {
        runOnUiThread(() -> web.evaluateJavascript("window.Darna && Darna.onPhoneMessage(" + json + ")", null));
    }

    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 19) {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            web.evaluateJavascript("window.onTvBack ? String(window.onTvBack()) : 'false'", value -> {
                if (value == null || !value.contains("true")) moveTaskToBack(true);
            });
            return true;
        }
        if (keyCode == KeyEvent.KEYCODE_MENU) {
            web.evaluateJavascript("window.Darna && Darna.openSettings && Darna.openSettings()", null);
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onResume() {
        super.onResume();
        hideBars();
        if (web != null) web.evaluateJavascript("window.Darna && Darna.onResume && Darna.onResume()", null);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @Override
    protected void onDestroy() {
        if (server != null) server.shutdown();
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
