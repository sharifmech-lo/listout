package co.listout.shot;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.graphics.pdf.PdfDocument;
import android.media.projection.MediaProjectionManager;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.Size;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.text.SimpleDateFormat;
import java.util.*;

public class MainActivity extends Activity {
  static volatile boolean front;
  private final LinkedHashSet<Uri> sel = new LinkedHashSet<>(); private LinearLayout root;

  static boolean ml(Context c) { return c.getSharedPreferences("s", 0).getBoolean("ml", true); }
  static String t(Context c, String en, String mal) { return ml(c) ? mal : en; }
  private String t(String en, String mal) { return t(this, en, mal); }
  private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); ScrollView s = new ScrollView(this); s.setBackgroundColor(0xFFF5F5F4); s.setFitsSystemWindows(true); root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setPadding(dp(16), dp(16), dp(16), dp(24)); s.addView(root); setContentView(s);
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 5);
  }
  @Override protected void onResume() { super.onResume(); front = true; draw(); }
  @Override protected void onPause() { super.onPause(); front = false; }

  private Button btn(String s, boolean main, View.OnClickListener l) {
    Button b = new Button(this); b.setText(s); b.setAllCaps(false); b.setTextSize(main ? 18 : 15); b.setTypeface(Typeface.DEFAULT_BOLD); b.setTextColor(main ? 0xFF1C1917 : 0xFF1C1917); b.setMinHeight(dp(main ? 60 : 50)); b.setStateListAnimator(null);
    GradientDrawable g = new GradientDrawable(); g.setCornerRadius(dp(14)); g.setColor(main ? 0xFFF97316 : 0xFFFFFFFF); if (!main) g.setStroke(dp(1), 0xFFD6D3D1); b.setBackground(g); b.setOnClickListener(l); return b;
  }
  private TextView txt(String s, int sp, boolean bold, int col) { TextView v = new TextView(this); v.setText(s); v.setTextSize(sp); v.setTextColor(col); if (bold) v.setTypeface(Typeface.DEFAULT_BOLD); v.setPadding(0, dp(6), 0, dp(6)); return v; }
  private void add(View v) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.topMargin = dp(8); root.addView(v, p); }

  private void draw() {
    root.removeAllViews(); LinearLayout h = new LinearLayout(this); h.setGravity(Gravity.CENTER_VERTICAL); h.addView(txt("ListOut Screenshot", 22, true, 0xFF1C1917), new LinearLayout.LayoutParams(0, -2, 1));
    h.addView(btn(ml(this) ? "English" : "മലയാളം", false, v -> { getSharedPreferences("s", 0).edit().putBoolean("ml", !ml(this)).apply(); draw(); })); add(h);
    add(btn("📸 " + t("Take a screenshot", "സ്ക്രീൻഷോട്ട് എടുക്കുക"), true, v -> startActivityForResult(getSystemService(MediaProjectionManager.class).createScreenCaptureIntent(), 7)));
    add(txt(Build.VERSION.SDK_INT >= 34 ? t("The phone asks what to take. Choose “A single app”, then pick the app from the open ones.", "എന്ത് എടുക്കണം എന്ന് ഫോൺ ചോദിക്കും. “A single app” (ഒരു ആപ്പ്) തിരഞ്ഞെടുത്ത്, തുറന്നിരിക്കുന്നവയിൽ നിന്ന് ആപ്പ് തൊടുക.") : t("After you allow it, open the app you want within 6 seconds.", "അനുവദിച്ച ശേഷം 6 സെക്കന്റിനുള്ളിൽ വേണ്ട ആപ്പ് തുറക്കുക."), 15, false, 0xFF57534E));
    List<Uri> L = shots(); sel.retainAll(L); if (L.isEmpty()) return;
    add(txt(sel.isEmpty() ? t("Your screenshots. Tap to choose.", "എടുത്തവ. തിരഞ്ഞെടുക്കാൻ തൊടുക.") : t("Chosen: ", "തിരഞ്ഞെടുത്തത്: ") + sel.size(), 16, true, 0xFF1C1917));
    if (!sel.isEmpty()) {
      add(btn("↗ " + t("Send (ListOut Scan, WhatsApp …)", "അയക്കുക (ListOut Scan, WhatsApp …)"), true, v -> send(new ArrayList<>(sel), "image/png")));
      LinearLayout r = new LinearLayout(this); LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, -2, 1); r.addView(btn(t("Make a PDF", "PDF ആക്കുക"), false, v -> pdf()), p); LinearLayout.LayoutParams p2 = new LinearLayout.LayoutParams(0, -2, 1); p2.leftMargin = dp(8); r.addView(btn("🗑 " + t("Delete", "ഡിലീറ്റ്"), false, v -> del()), p2); add(r);
    }
    GridLayout g = new GridLayout(this); g.setColumnCount(3); int w = (getResources().getDisplayMetrics().widthPixels - dp(32)) / 3 - dp(8);
    for (Uri u : L) {
      ImageView i = new ImageView(this); i.setScaleType(ImageView.ScaleType.FIT_CENTER); boolean on = sel.contains(u); GradientDrawable d = new GradientDrawable(); d.setCornerRadius(dp(10)); d.setColor(0xFFE7E5E4); d.setStroke(dp(on ? 4 : 1), on ? 0xFFEA580C : 0xFFD6D3D1); i.setBackground(d); i.setPadding(dp(6), dp(6), dp(6), dp(6)); i.setContentDescription(t("Screenshot", "സ്ക്രീൻഷോട്ട്") + (on ? " ✓" : ""));
      try { i.setImageBitmap(getContentResolver().loadThumbnail(u, new Size(360, 640), null)); } catch (IOException e) { }
      i.setOnClickListener(v -> { if (!sel.remove(u)) sel.add(u); draw(); }); GridLayout.LayoutParams p = new GridLayout.LayoutParams(); p.width = w; p.height = w * 17 / 10; p.setMargins(dp(4), dp(4), dp(4), dp(4)); g.addView(i, p);
    }
    add(g);
  }

  private List<Uri> shots() {
    List<Uri> L = new ArrayList<>(); Uri base = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
    try (Cursor c = getContentResolver().query(base, new String[]{MediaStore.Images.Media._ID}, MediaStore.Images.Media.RELATIVE_PATH + "=?", new String[]{ShotService.DIR + "/"}, MediaStore.Images.Media.DATE_ADDED + " DESC")) { while (c != null && c.moveToNext() && L.size() < 30) L.add(ContentUris.withAppendedId(base, c.getLong(0))); } catch (Exception e) { }
    return L;
  }

  @Override protected void onActivityResult(int q, int code, Intent data) {
    super.onActivityResult(q, code, data); if (q != 7) return;
    if (code != RESULT_OK || data == null) { Toast.makeText(this, t("Not allowed. Nothing was taken.", "അനുവദിച്ചില്ല. ഒന്നും എടുത്തില്ല."), Toast.LENGTH_LONG).show(); return; }
    startForegroundService(new Intent(this, ShotService.class).putExtra("code", code).putExtra("data", data));
  }

  private void send(ArrayList<Uri> L, String type) {
    Intent i = L.size() == 1 ? new Intent(Intent.ACTION_SEND).putExtra(Intent.EXTRA_STREAM, L.get(0)) : new Intent(Intent.ACTION_SEND_MULTIPLE).putParcelableArrayListExtra(Intent.EXTRA_STREAM, L);
    ClipData cd = ClipData.newRawUri("", L.get(0)); for (int k = 1; k < L.size(); k++) cd.addItem(new ClipData.Item(L.get(k))); i.setClipData(cd); i.setType(type).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); startActivity(Intent.createChooser(i, null));
  }

  private void pdf() {
    try {
      PdfDocument d = new PdfDocument(); int n = 0;
      for (Uri u : sel) { Bitmap b; try (InputStream in = getContentResolver().openInputStream(u)) { b = BitmapFactory.decodeStream(in); } if (b == null) continue; float k = 842f / Math.max(b.getWidth(), b.getHeight()); int w = Math.round(b.getWidth() * k), h = Math.round(b.getHeight() * k); PdfDocument.Page p = d.startPage(new PdfDocument.PageInfo.Builder(w, h, ++n).create()); p.getCanvas().drawBitmap(b, null, new RectF(0, 0, w, h), new Paint(Paint.FILTER_BITMAP_FLAG)); d.finishPage(p); b.recycle(); }
      ContentValues v = new ContentValues(); v.put(MediaStore.Downloads.DISPLAY_NAME, "Screenshots " + new SimpleDateFormat("dd-MM-yyyy HH.mm.ss", Locale.US).format(new Date()) + ".pdf"); v.put(MediaStore.Downloads.MIME_TYPE, "application/pdf"); Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
      try (OutputStream o = getContentResolver().openOutputStream(u)) { d.writeTo(o); } d.close(); send(new ArrayList<>(Collections.singletonList(u)), "application/pdf");
    } catch (Exception e) { Toast.makeText(this, e.getMessage(), Toast.LENGTH_LONG).show(); }
  }

  private void del() {
    new AlertDialog.Builder(this).setMessage(t("Delete the chosen ones?", "തിരഞ്ഞെടുത്തവ ഡിലീറ്റ് ചെയ്യട്ടെ?")).setNegativeButton(t("No", "വേണ്ട"), null).setPositiveButton(t("Delete", "ഡിലീറ്റ്"), (d, w) -> { for (Uri u : new ArrayList<>(sel)) try { getContentResolver().delete(u, null, null); } catch (Exception e) { } sel.clear(); draw(); }).show();
  }
}
