/*framework by me, cowork with Claude*/
import http from 'node:http';
/*
url: http://127.0.0.1:6573
init: 
     callee POST once (body ignored, wait),
     then caller POST first words,
     then keep posting
tel: POST /callee "content" <===> Server <===> POST /caller "content"
  /callee post as response of /caller
  /caller post as response of /callee
*/
class postel{
  static #p2p = new Map(); //my address -> postel
  static #null_handle = postel.#init_null_handle; //#freceive null handle
  
  #freceive = null; //null idle, undefined reading body, function waiting
  #target; //where to deliver
  
  constructor(){
    switch(postel.#p2p.size){
      case 0:
        this.#target = "/callee";
        postel.#p2p.set("/caller", this);
        break;
      case 1:
        this.#target = "/caller";
        postel.#p2p.set("/callee", this);
        break;
      default:
        throw new Error("no more seats");
    }
  }


  static async post(req,res){
    let obj = postel.#p2p.get(req.url);
    if(obj === undefined){
      req.resume();
      res.writeHead(
        400,
        {
          "Content-Type":
            "text/plain; charset=utf-8"
        }
      );
      res.end("bad path, use POST /caller or /callee");
    }else if (req.method !== 'POST') {
      req.resume();
      res.writeHead(
        405, {
          "Content-Type": "text/plain; charset=utf-8",
          "Allow": "POST"
        }
      );
      res.end("method not allowed, use POST");
    }else{
      obj.#post(req,res);
    }
  }

  static #init_null_handle(self,res,self_addr){
    if(self_addr=== "/callee"){
      res.writeHead(
        200,
        {
          "Content-Type":
            "text/plain; charset=utf-8"
        }
      );
      self.#freceive = (receive) => {
        res.end(receive);
        self.#freceive = null;
      };
      postel.#null_handle = postel.#tel_null_handle;
    }else{
      postel.#tel_null_handle(self,res,self_addr);
    }
  }
  
  static #tel_null_handle(self,res,_no_used_){
    res.writeHead(
      502,
      {
        "Content-Type":
          "text/plain; charset=utf-8"
      }
    );
    res.end("peer is not waiting yet, retry later");  
    self.#freceive = null;
  }

  async #post(req,res){
    if(this.#freceive === null){
      this.#freceive = undefined;
      
      let send = "";
      req.setEncoding('utf8');
      for await (const chunk of req) {
        send = send + chunk;
      }

      let other = postel.#p2p.get(this.#target);
      if(other.#freceive === null){
        postel.#null_handle(this,res,other.#target);
        //other.#target is my own address
      }else{
        res.writeHead(
          200,
          {
            "Content-Type":
              "text/plain; charset=utf-8"
          }
        );
        this.#freceive = (receive) => {
          res.end(receive);
          this.#freceive = null;
        };
        other.#freceive(send);
      }
    }else{
      req.resume();
      res.writeHead(
        409,
        {
          "Content-Type":
            "text/plain; charset=utf-8"
        }
      );
      res.end("your previous post is still waiting for the reply, don't post again"); 
    }
  }
  
}
new postel();
new postel();
http.createServer(
  postel.post
).listen(
  6573, //ascii code AI
  "127.0.0.1"
);
