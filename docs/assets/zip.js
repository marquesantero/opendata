 // A small, offline ZIP writer for known filenames. Entries are UTF-8, stored without compression.
 function kitZip(files){
  const encode=new TextEncoder(),body=[],index=[]
  const part=(len,values)=>{
   const arr=new Uint8Array(len),view=new DataView(arr.buffer)
   for(const [off,size,n] of values)view['setUint'+size](off,n,true)
   return arr
  }
  let pos=0,size=0,count=0
  for(const [name,text] of Object.entries(files)){
   const key=encode.encode(name),bytes=encode.encode(text)
   let crc=-1
   for(const x of bytes){crc^=x;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
   const info=[[4,16,20],[6,16,2048],[12,16,33],[14,32,~crc],[18,32,bytes.length],[22,32,bytes.length],[26,16,key.length]]
   body.push(part(30,[[0,32,0x04034b50],...info]),key,bytes)
   index.push(part(46,[[0,32,0x02014b50],[4,16,20],...info.map(([p,b,n])=>[p+2,b,n]),[42,32,pos]]),key)
   pos+=30+key.length+bytes.length;size+=46+key.length;count++
  }
  return new Blob([...body,...index,part(22,[[0,32,0x06054b50],[8,16,count],[10,16,count],[12,32,size],[16,32,pos]])],{type:'application/zip'})
 }
