package fr.miette;

import com.google.zxing.*;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.oned.MultiFormatOneDReader;
import java.util.*;

final class Decoder {
 private final Map<DecodeHintType,Object> hints=new EnumMap<>(DecodeHintType.class);
 private final MultiFormatOneDReader reader;
 Decoder(){
  hints.put(DecodeHintType.TRY_HARDER,true);
  hints.put(DecodeHintType.POSSIBLE_FORMATS,Arrays.asList(BarcodeFormat.EAN_13,BarcodeFormat.EAN_8,BarcodeFormat.UPC_A));
  reader=new MultiFormatOneDReader(hints);
 }
 // The luminance plane is shared by camera previews and locally selected pictures.
 String decode(byte[] y,int width,int height){
  if(y==null||width<1||height<1||y.length<(long)width*height)return null;
  String result=read(y,width,height);
  if(result!=null)return result;
  byte[] rotated=new byte[width*height];
  for(int row=0;row<height;row++){
   int src=row*width,dest=height-1-row;
   for(int col=0;col<width;col++,dest+=height)rotated[dest]=y[src+col];
  }
  return read(rotated,height,width);
 }
 private String read(byte[] pixels,int w,int h){
  LuminanceSource source=new PlanarYUVLuminanceSource(pixels,w,h,0,0,w,h,false);
  for(int pass=0;pass<2;pass++){
   try{
    Result result=reader.decode(new BinaryBitmap(new HybridBinarizer(pass==0?source:source.invert())),hints);
    return result.getText();
   }catch(ReaderException ignored){}finally{reader.reset();}
  }
  return null;
 }
}
