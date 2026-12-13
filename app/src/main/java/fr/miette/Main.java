package fr.miette;
import android.app.*;
import android.content.*;
import android.webkit.*;
import android.os.*;
import android.view.*;
import java.util.concurrent.*;
import java.net.*;
import java.io.*;
import org.json.JSONObject;

public class Main extends Activity {
 WebView w; Catalog catalog;
 ExecutorService pool=Executors.newFixedThreadPool(3);
 public void onCreate(Bundle b){
  super.onCreate(b);
  catalog=new Catalog(this);w=new WebView(this);
  android.widget.FrameLayout root=new android.widget.FrameLayout(this);root.addView(w);setContentView(root);
  getWindow().getDecorView().setSystemUiVisibility(8208);
  getWindow().setStatusBarColor(0xfffafaf6);
  getWindow().setNavigationBarColor(0xffffffff);
  root.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i.consumeSystemWindowInsets();
  });
  w.getSettings().setJavaScriptEnabled(true);
  w.getSettings().setDomStorageEnabled(true);
  w.getSettings().setAllowFileAccess(false);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    if("https".equals(r.getUrl().getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,r.getUrl()));}catch(Exception ignored){}
    return true;
   }
  });
  w.addJavascriptInterface(this,"Phone");
  w.loadUrl("file:///android_asset/index.html");
 }
 void js(String s){runOnUiThread(()->{if(!isDestroyed())w.evaluateJavascript(s,null);});}
 @JavascriptInterface public void scan(){runOnUiThread(()->{
  if(checkSelfPermission("android.permission.CAMERA")!=0) requestPermissions(new String[]{"android.permission.CAMERA"},1);
  else startActivityForResult(new Intent(this,Scan.class),2);
 });}
 public void onRequestPermissionsResult(int n,String[] p,int[] a){
  if(a.length>0&&a[0]==0)scan();else js("manual()");
 }
 @JavascriptInterface public void pickBarcode(){
  runOnUiThread(()->{
   try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),3);}
   catch(ActivityNotFoundException ex){js("unreadable()");}
  });
 }
 void decodePhoto(android.net.Uri uri){
  pool.execute(()->{
   String code=null;
   try{
    android.graphics.BitmapFactory.Options opts=new android.graphics.BitmapFactory.Options();
    opts.inJustDecodeBounds=true;
    try(InputStream in=getContentResolver().openInputStream(uri)){
     android.graphics.BitmapFactory.decodeStream(in,null,opts);
    }
    int size=Math.max(opts.outWidth,opts.outHeight);
    if(size<1||size>100000)throw new IOException();
    opts.inJustDecodeBounds=false;
    opts.inSampleSize=1;
    while(size/opts.inSampleSize>2000)opts.inSampleSize*=2;
    android.graphics.Bitmap bitmap;
    try(InputStream in=getContentResolver().openInputStream(uri)){
     bitmap=android.graphics.BitmapFactory.decodeStream(in,null,opts);
    }
    if(bitmap==null)throw new IOException();
    int w=bitmap.getWidth(),h=bitmap.getHeight();
    int[] row=new int[w];
    byte[] pixels=new byte[w*h];
    for(int y=0;y<h;y++){
     bitmap.getPixels(row,0,w,0,y,w,1);
     for(int x=0;x<w;x++){
      int c=row[x];
      pixels[y*w+x]=(byte)((((c>>16)&255)+2*((c>>8)&255)+(c&255))>>2);
     }
    }
    bitmap.recycle();
    code=new Decoder().decode(pixels,w,h);
   }catch(Exception ignored){}
   js(code==null?"unreadable()":"scanned("+JSONObject.quote(code)+")");
  });
 }
 protected void onActivityResult(int n,int result,Intent i){
  if(n==3&&result==RESULT_OK&&i!=null&&i.getData()!=null)decodePhoto(i.getData());
  if(n==2&&result==RESULT_OK)js("scanned("+JSONObject.quote(i.getStringExtra("code"))+")");
 }
 @JavascriptInterface public void lookup(int id,String q,String brand,String category,boolean alcohol,int offset){
  pool.execute(()->{
   String result="null";
   try{result=JSONObject.quote(catalog.search(q,brand,category,alcohol,offset));}
   catch(Exception e){android.util.Log.e("Miette","Catalogue indisponible",e);}
   js("reply("+id+","+result+")");
  });
 }
 @JavascriptInterface public void request(int id,String q,boolean barcode,int page){
  pool.execute(()->{
   String result="null";
   try{
    String fields="code,product_name,product_name_fr,brands,nutriments,categories,main_category,additives_tags,additives_n,image_front_small_url,nova_group,allergens,traces,ingredients_text_fr,ingredients_text";
    String url=barcode?"https://world.openfoodfacts.org/api/v2/product/"+q.replaceAll("[^0-9]","")+".json?fields="+fields+",categories_tags,allergens_tags,traces_tags,quantity":
    "https://search.openfoodfacts.org/search?langs=fr&page_size=20&page="+Math.max(1,page)+"&sort_by=-unique_scans_n&fields="+fields+"&q="+URLEncoder.encode(q,"UTF-8");
    HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();
    c.setRequestProperty("User-Agent","Miette/2.1 (Android; fr.miette)");
    c.setConnectTimeout(7000);c.setReadTimeout(9500);
    if(c.getResponseCode()==404) result="{}";
    else try(BufferedReader r=new BufferedReader(new InputStreamReader(c.getInputStream(),"UTF-8"))){
     StringBuilder s=new StringBuilder();String l;
     while((l=r.readLine())!=null&&s.length()<3000000)s.append(l);
     result=JSONObject.quote(s.toString());
    }
   }catch(Exception ignored){}
   js("reply("+id+","+result+")");
  });
 }
 public void onBackPressed(){w.evaluateJavascript("back()",s->{if(!"true".equals(s))finish();});}
 protected void onDestroy(){pool.shutdownNow();catalog.close();w.destroy();super.onDestroy();}
}



