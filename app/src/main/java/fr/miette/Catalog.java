package fr.miette;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import java.io.*;
import java.util.*;
import java.security.MessageDigest;
import org.json.JSONObject;

// Copy a bundled snapshot atomically on the first local lookup after an update.
final class Catalog {
 private final Context app;
 private SQLiteDatabase db;
 Catalog(Context context){app=context.getApplicationContext();}
 private synchronized SQLiteDatabase open() throws Exception{
  if(db!=null)return db;
  String version;
  try(InputStream in=app.getAssets().open("catalog.json"); Scanner s=new Scanner(in,"UTF-8")){
   version=new JSONObject(s.useDelimiter("\\A").next()).getString("version");
  }
  File dir=app.getNoBackupFilesDir();
  File file=new File(dir,"products-"+version+".db");
  if(!file.exists()){
   File tmp=new File(dir,"products.tmp");
   MessageDigest sha=MessageDigest.getInstance("SHA-256");
   try(InputStream in=app.getAssets().open("catalog.db"); FileOutputStream out=new FileOutputStream(tmp)){
    byte[] buf=new byte[131072];int n;
    while((n=in.read(buf))!=-1){sha.update(buf,0,n);out.write(buf,0,n);}
    out.getFD().sync();
   }
   StringBuilder digest=new StringBuilder();
   for(byte b:sha.digest())digest.append(String.format(Locale.ROOT,"%02x",b&255));
   if(!version.contentEquals(digest)||!tmp.renameTo(file))throw new IOException("Catalogue incomplet");
  }
  db=SQLiteDatabase.openDatabase(file.getPath(),null,SQLiteDatabase.OPEN_READONLY|SQLiteDatabase.NO_LOCALIZED_COLLATORS);
  File[] previous=dir.listFiles();
  if(previous!=null)for(File f:previous)if(!file.equals(f)&&f.getName().matches("products-[0-9a-f]{64}\\.db"))f.delete();
  return db;
 }
 String search(String q,String brand,String category,boolean alcohol,int offset)throws Exception{
  StringBuilder sql=new StringBuilder("SELECT payload FROM products WHERE 1");
  ArrayList<String> args=new ArrayList<>();
  if(q.matches("[0-9]{8,14}")){
   sql.append(" AND code IN (?,?)");args.add(q);args.add(q.length()==12?"0"+q:q.length()==13&&q.startsWith("0")?q.substring(1):q);
  }else if(!q.isEmpty()){
   for(String word:q.split(" ",8)){sql.append(" AND label LIKE ?");args.add("%"+word+"%");}
  }
  if(alcohol)sql.append(" AND alcohol=1");
  if(!category.isEmpty()){sql.append(" AND category=?");args.add(category);}
  if(!brand.isEmpty()){sql.append(" AND brand LIKE ?");args.add("%"+brand+"%");}
  sql.append(" ORDER BY rowid LIMIT 25 OFFSET ?");args.add(String.valueOf(Math.max(offset,0)));
  StringBuilder result=new StringBuilder("{\"hits\":[");
  int n=0;
  try(Cursor c=open().rawQuery(sql.toString(),args.toArray(new String[0]))){
   while(c.moveToNext()&&n<24){if(n++>0)result.append(',');result.append(c.getString(0));}
   return result.append("],\"more\":").append(c.getCount()>24).append("}").toString();
  }
 }
 synchronized void close(){if(db!=null)db.close();}
}
