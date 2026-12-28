package co.listout.shot;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.graphics.*;
import android.hardware.display.*;
import android.media.*;
import android.media.projection.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.DisplayMetrics;
import android.view.WindowManager;
import android.widget.Toast;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.text.SimpleDateFormat;
import java.util.*;

/** One permission = one picture. The phone's own window lets the user pick the app; this service takes one frame of it, saves it and stops. */
public class ShotService extends Service {
  static final String CH = "shot", DIR = Environment.DIRECTORY_PICTURES + "/ListOut";
  private final Handler ui = new Handler(Looper.getMainLooper());
  private MediaProjection mp; private VirtualDisplay vd; private ImageReader reader; private Image last; private boolean done; private int dpi;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent in, int flags, int id) {
    NotificationManager nm = getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel(CH, "Screenshot", NotificationManager.IMPORTANCE_HIGH));
    startForeground(1, note(MainActivity.t(this, "Taking the screenshot…", "സ്ക്രീൻഷോട്ട് എടുക്കുന്നു…"), null), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION);
    Intent data = in == null ? null : (Intent) in.getParcelableExtra("data");
    if (data == null || mp != null) { if (mp == null) end(); return START_NOT_STICKY; }
    try {
      mp = getSystemService(MediaProjectionManager.class).getMediaProjection(in.getIntExtra("code", 0), data);
      mp.registerCallback(new MediaProjection.Callback() {
        @Override public void onStop() { end(); }
        @Override public void onCapturedContentResize(int w, int h) { if (!done && vd != null && w > 0 && h > 0 && (reader.getWidth() != w || reader.getHeight() != h)) { ImageReader old = reader; open(w, h); vd.resize(w, h, dpi); vd.setSurface(reader.getSurface()); drop(); old.close(); } }
      }, ui);
      DisplayMetrics m = new DisplayMetrics(); getSystemService(WindowManager.class).getDefaultDisplay().getRealMetrics(m); dpi = m.densityDpi; open(m.widthPixels, m.heightPixels);
      vd = mp.createVirtualDisplay("shot", m.widthPixels, m.heightPixels, dpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, reader.getSurface(), null, ui);
      // one app was picked: the phone opens it in front of us. The whole screen was picked: we are still in front, so there is time to open the app
      ui.postDelayed(() -> { if (!MainActivity.front) ui.postDelayed(this::take, 900); else { say(MainActivity.t(this, "Open the app now. The picture is taken in 6 seconds.", "വേണ്ട ആപ്പ് ഇപ്പോൾ തുറക്കുക. 6 സെക്കന്റ് കഴിഞ്ഞ് ചിത്രം എടുക്കും.")); ui.postDelayed(this::take, 6000); } }, 1300);
    } catch (Exception e) { fail(e); }
    return START_NOT_STICKY;
  }

  private void open(int w, int h) {
    reader = ImageReader.newInstance(w, h, PixelFormat.RGBA_8888, 3);
    reader.setOnImageAvailableListener(r -> { try { Image i = r.acquireLatestImage(); if (i != null) { if (last != null) last.close(); last = i; } } catch (Exception e) { } }, ui);
  }
  private void drop() { if (last != null) { last.close(); last = null; } }

  private void take() {
    if (done) return;
    try {
      if (last == null) throw new Exception("no picture");
      Image.Plane p = last.getPlanes()[0]; ByteBuffer b = p.getBuffer(); int w = last.getWidth(), h = last.getHeight(), row = p.getRowStride() / p.getPixelStride();
      Bitmap full = Bitmap.createBitmap(row, h, Bitmap.Config.ARGB_8888); full.copyPixelsFromBuffer(b); Bitmap pic = Bitmap.createBitmap(full, 0, 0, w, h);
      ContentValues v = new ContentValues(); v.put(MediaStore.Images.Media.DISPLAY_NAME, "Screenshot " + new SimpleDateFormat("dd-MM-yyyy HH.mm.ss", Locale.US).format(new Date()) + ".png"); v.put(MediaStore.Images.Media.MIME_TYPE, "image/png"); v.put(MediaStore.Images.Media.RELATIVE_PATH, DIR);
      Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
      try (OutputStream o = getContentResolver().openOutputStream(u)) { pic.compress(Bitmap.CompressFormat.PNG, 100, o); }
      done = true; String s = MainActivity.t(this, "Screenshot taken. Tap to go back.", "സ്ക്രീൻഷോട്ട് എടുത്തു. തിരികെ പോകാൻ തൊടുക.");
      getSystemService(NotificationManager.class).notify(2, note(s, pic)); say(s);
      try { startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { }
      end();
    } catch (Exception e) { fail(e); }
  }

  private Notification note(String s, Bitmap pic) {
    PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    Notification.Builder b = new Notification.Builder(this, CH).setSmallIcon(android.R.drawable.ic_menu_camera).setContentTitle("ListOut Screenshot").setContentText(s).setContentIntent(pi).setAutoCancel(true);
    if (pic != null) b.setLargeIcon(Bitmap.createScaledBitmap(pic, 160, Math.max(1, 160 * pic.getHeight() / pic.getWidth()), true));
    return b.build();
  }
  private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
  private void fail(Exception e) { done = true; say(MainActivity.t(this, "Not taken: ", "എടുക്കാൻ പറ്റിയില്ല: ") + e.getMessage()); end(); }
  private void end() { done = true; ui.removeCallbacksAndMessages(null); if (vd != null) { vd.release(); vd = null; } drop(); if (reader != null) { reader.close(); reader = null; } if (mp != null) { MediaProjection m = mp; mp = null; m.stop(); } stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }
}
