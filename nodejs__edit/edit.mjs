/*framework by me, cowork with Gemini*/
export class edit{
  #content;

  /*
  locate a part of content via before and after
  specially:
     before === "" if there is no content before
     after === "" if there is no content after 
  */
  #locate(before,after){
    if(
      typeof(before) === "string"
      && typeof(after) === "string"
    ){
      //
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
