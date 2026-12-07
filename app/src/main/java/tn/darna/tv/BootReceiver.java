package tn.darna.tv;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** يفتح دارنا عند تشغيل التلفاز (إن سمح نظام الشاشة بذلك). */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        String a = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.QUICKBOOT_POWERON".equals(a)) {
            Intent i = new Intent(ctx, MainActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try { ctx.startActivity(i); } catch (Exception ignored) { }
        }
    }
}
