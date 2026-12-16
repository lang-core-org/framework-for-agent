/*framework by me, cowork with Gemini*/
export class edit{
  #content;



  static #find_unique(str,sub,info,pos){
    let k = str.indexOf(sub,pos);
    if(k === -1){
      throw new Error(`${info} not found`);
    }else if(str.indexOf(sub,k + sub.length) === -1){
      return k;
    }else{
      throw new Error(`${info} is not unique`);
    }
  }
  
  /*
  located a part of <content> between <before> and <after>
     <before> unique in while <content>
     <after> unique after <before>
  specially:
      <before> is "": content start 
      <after> is "": content end
  */
  #locate(before,after){
    if(
      typeof(before) === "string"
      && typeof(after) === "string"
    ){
      let start = 0;
      let end = this.#content.length - 1;
    }else{
      throw new Error("edit.#locate(before,after): requires all params is string");
    }
  }
  
  constructor(content){
    if(typeof(content) === "string"){
      this.#content = content;
    }else{
      throw new Error("new edit(content): requires content is string");
    }
  }
}
