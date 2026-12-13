package fr.miette;
import android.app.*;
import android.content.*;
import android.os.*;
import android.view.*;
import android.widget.*;
import android.hardware.Camera;
import com.google.zxing.*;
import com.google.zxing.common.*;
import com.google.zxing.oned.*;
import java.util.*;
import java.util.concurrent.*;
public class Scan extends Activity implements SurfaceHolder.Callback{
 private final Decoder decoder=new Decoder(); Camera cam;
 SurfaceView preview;
 ExecutorService reader=Executors.newSingleThreadExecutor();
 public void onCreate(Bundle b){
  super.onCreate(b);
  FrameLayout f=new FrameLayout(this);
  preview=new SurfaceView(this);
  f.addView(preview);preview.getHolder().addCallback(this);
  Button exit=new Button(this);exit.setText("Fermer  ×");exit.setOnClickListener(v->finish());
  f.addView(exit,new FrameLayout.LayoutParams(-2,-2,Gravity.TOP|Gravity.RIGHT));
  Button manual=new Button(this);manual.setText("Saisir le code manuellement");
  manual.setOnClickListener(v->done(""));
  f.addView(manual,new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM));
  TextView t=new TextView(this);t.setText("Centrez le code-barres à l’horizontale");t.setGravity(17);t.setTextColor(-1);t.setTextSize(17);t.setBackgroundColor(0x99000000);t.setPadding(12,28,12,28);
  FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(-1,-2,Gravity.TOP);lp.topMargin=(int)(110*getResources().getDisplayMetrics().density);f.addView(t,lp);
  f.setFitsSystemWindows(true);setContentView(f);
 }
 void done(String code){setResult(RESULT_OK,new Intent().putExtra("code",code));finish();}
 void start(){
  if(cam!=null||!preview.getHolder().getSurface().isValid())return;
  try{
   cam=Camera.open();cam.setDisplayOrientation(90);
   Camera.Parameters p=cam.getParameters();
   if(p.getSupportedFocusModes().contains("continuous-picture"))p.setFocusMode("continuous-picture");
   cam.setParameters(p);cam.setPreviewDisplay(preview.getHolder());cam.startPreview();next();
  }catch(Exception e){done("");}
 }
 void next(){
  if(cam==null||isFinishing())return;
  cam.setOneShotPreviewCallback((data,c)->{
   if(c!=cam||reader.isShutdown())return;
   Camera.Size size=c.getParameters().getPreviewSize();
   reader.execute(()->{
    String found=decoder.decode(data,size.width,size.height);
    runOnUiThread(()->{if(cam==c){if(found!=null)done(found);else next();}});
   });
  });
 }
 void stop(){if(cam!=null){cam.release();cam=null;}}
 public void surfaceCreated(SurfaceHolder h){start();}
 public void surfaceChanged(SurfaceHolder h,int f,int w,int ht){}
 public void surfaceDestroyed(SurfaceHolder h){stop();}
 protected void onPause(){stop();super.onPause();}
 protected void onResume(){super.onResume();start();}
 protected void onDestroy(){reader.shutdownNow();super.onDestroy();}
}

