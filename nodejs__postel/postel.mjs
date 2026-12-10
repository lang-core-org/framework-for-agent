/*framework by me, cowork with Claude*/
import http from 'node:http';
/*
url: http://127.0.0.1:6573
init: POST /left or /right "", then keep post to /left or /right
tel: POST /left "non-empty" <===> Server <===> POST /right "non-empty"
  /left post as response of /right
  /right post as response of /left
*/
class postel{
  static #p2p = new Map(); //my address -> postel
  
  #freceive = null; //receive text
  #target; //where to deliver
  
  constructor(){
    switch(postel.#p2p.size()){
      case 0:
        this.#target = "/right";
        postel.#p2p.set("/left",this);
        break;
      case 1:
        this.#target = "/left";
        postel.#p2p.set("/right",this);
        break;
      default:
        throw new Error("no more sits");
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
      res.end("bad request: use POST /left or /right, then kept");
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

  async #post(req,res){
    if(this.#freceive === null){
      this.#freceive = undefined;
      
      let send = "";
      req.setEncoding('utf8');
      for await (const chunk of req) {
        send = send + chunk;
      }

      let other = postel.#p2p.get(this.#target);
      if(send === ""){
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
      }else if(other === undefined){
        res.writeHead(
          404,
          {
            "Content-Type":
              "text/plain; charset=utf-8"
          }
        );
        res.end("target not found");
        this.#freceive = null;
      }else if(other.#freceive === null){
        res.writeHead(
          502,
          {
            "Content-Type":
              "text/plain; charset=utf-8"
          }
        );
        res.end("target unreachable");
        this.#freceive = null;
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
      res.end("you have posted, don't post again");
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
