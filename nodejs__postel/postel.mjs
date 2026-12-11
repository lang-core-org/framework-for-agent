/*framework by me, cowork with Claude, Gemini*/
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
reset:
  on disconnect, each side receives 502 once
  retries while waiting for peer receive 503
  after both sides receive 502, server resets to init
*/
class postel{
  static #p2p = new Map(); //my address -> postel
  static #handle = postel.#open_handle;

  static #reading = undefined;
  static #idle = null;
  static #closed = 0;
  #freceive = postel.#idle; //null idle, undefined reading body, function waiting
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

  static #res_close(self,res){
       res.on(
            "close",
            () => {
                 self.#freceive = postel.#idle;
            }
       );
  }

  static #res_ok(self,res){
       res.writeHead(
            200,
            {
                 "Content-Type":
                      "text/plain; charset=utf-8"
            }
       );
       
       self.#freceive = (receive) => {
            res.end(receive);
       };
       postel.#res_close(self,res);
  }

  static #open_handle(self,res,self_addr){
    if(self_addr=== "/callee"){
      postel.#res_ok(self,res);
      postel.#handle = postel.#close_handle;
    }else{
      res.writeHead(
           502,
           {
                "Content-Type":
                     "text/plain; charset=utf-8"
           }
      );
     res.end("/callee is not waiting yet, retry later");
     postel.#res_close(self,res);
    }
  }
  
  static #close_handle(self,res,_no_used_){
       self.#freceive = postel.#closed;
       res.writeHead(
            502,
            {
                 "Content-Type": 
                      "text/plain; charset=utf-8",
                 "Connection":
                      "close"
            }
       );
       res.end("connection has closed, wait for peer to close then re-init");
  }

  async #post(req,res){
    if(this.#freceive === postel.#idle){
      this.#freceive = postel.#reading;
      
      let send = "";
      req.setEncoding('utf8');
      try{
           for await (const chunk of req) {
                send = send + chunk;
           }
      }catch(e){
           //client aborted while sending
           this.#freceive = postel.#idle;
           return;
      }

      let other = postel.#p2p.get(this.#target);
      if(
           other.#freceive === postel.#idle
           || other.#freceive === postel.#reading
      ){
        postel.#handle(this,res,other.#target);
        //other.#target is my own address
      }else if(other.#freceive === postel.#closed){
        postel.#close_handle(this,res,other.#target);
        //other.#target is my own address
        res.on(
             "close",
             () =>{
                  this.#freceive = postel.#idle;
                  other.#freceive = postel.#idle;
                  postel.#handle = postel.#open_handle;
             }
        );
      }else{
        postel.#res_ok(this,res);
        other.#freceive(send);
      }
    }else{
      req.resume();
     
      if(this.#freceive === postel.#closed){
           res.writeHead(
                503,
                {
                     "Content-Type": "text/plain; charset=utf-8",
                     "Retry-After": "5",
                }
           );
           res.end("service unavailable: connection is resetting, retry later");
      }else{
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
  
}
new postel();
new postel();
http.createServer(
  postel.post
).listen(
  6573, //ascii code AI
  "127.0.0.1"
);
