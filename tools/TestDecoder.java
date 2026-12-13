package fr.miette;
import com.google.zxing.*;
import com.google.zxing.common.BitMatrix;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.io.File;
public class TestDecoder {
 public static void main(String[] args)throws Exception{
  Decoder decoder=new Decoder();
  for(String code:new String[]{"3080216052885","80177173","036000291452"}){
   BarcodeFormat type=code.length()==8?BarcodeFormat.EAN_8:code.length()==12?BarcodeFormat.UPC_A:BarcodeFormat.EAN_13;
   BitMatrix bm=new MultiFormatWriter().encode(code,type,720,260);
   int w=920,h=600;
   byte[] y=new byte[w*h],rotated=new byte[w*h];
   BufferedImage image=new BufferedImage(w,h,BufferedImage.TYPE_BYTE_GRAY);
   for(int row=0;row<h;row++)for(int col=0;col<w;col++){
    int c=col>=100&&col<820&&row>=180&&row<440&&bm.get(col-100,row-180)?20:235;
    y[row*w+col]=(byte)c;
    image.getRaster().setSample(col,row,0,c);
    rotated[col*h+h-1-row]=(byte)(255-c);
   }
   String flat=decoder.decode(y,w,h),vertical=decoder.decode(rotated,h,w);
   if(!code.equals(flat)||!code.equals(vertical))throw new Error(code+" / "+flat+" / "+vertical);
   System.out.println(type+" normal et inversé à 90° OK");
   ImageIO.write(image,"png",new File("work/test-"+code+".png"));
  }
  if(decoder.decode(new byte[480*360],480,360)!=null)throw new Error("Faux positif");
 }
}
