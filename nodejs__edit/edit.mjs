/*framework by me, cowork with Gemini*/
export class edit{
  /*
  <view-content> : <content> from <begin_include> to <end_exclude>
  <view-content> is whole <content> in default
  */
  #content;
  #begin_include;
  #end_exclude;

  /*
    [[<begin_include>, <end_exclude>], ...]
    default is []
  */
  #view_level;

  #find_unique(sub, info, pos){
    let k = this.#content.indexOf(sub, pos);
    let is_exist = (t) => pos <= t && t + sub.length <= this.#end_exclude;
    let where = `<content> from ${pos} (includes) to ${this.#end_exclude} (excludes)`;
    if(is_exist(k) === false){
      throw new Error(
        `${info} not found in ${where}`
      );
    }else if(
      is_exist(
        this.#content.indexOf(sub, k + 1)
      ) === false
    ){
      return k;
    }else{
      throw new Error(
        `${info} is not unique in ${where}`
      );
    }
  }

  /*
  locate a subview of <view-content> between <before> and <after>,
  if successed, <view-content> will be updated to this subview
  specially:
    <before> "" is begin of <view-content>
    <after> "" is end of <view-content>
  returns:
    newest <view-content>
  */
  #subview(before, after, view_level_update){
    if(
      typeof(before) === "string"
      && typeof(after) === "string"
    ){
      let begin_include;
      let end_exclude;
      
      if(before === ""){
        begin_include = this.#begin_include;
      }else{
        begin_include = this.#find_unique(before, "<before>", this.#begin_include) + before.length;
      }
      
      if(after === ""){
        end_exclude = this.#end_exclude;
      }else{
        end_exclude = this.#find_unique(after, "<after>", begin_include);
      }
      
      view_level_update();
      
      this.#begin_include = begin_include;
      this.#end_exclude = end_exclude;

      return this.toString();
    }else{
      throw new Error(
        "edit.#subview(before, after): requires all params is string"
      );
    }
  }

  /*
  see more at: this.#subview
  lastest view_level will be original <view-content>
  */
  locate(before, after){
    return this.#subview(
      before,
      after,
      () => {
        this.#view_level.push(
          [
            this.#begin_include,
            this.#end_exclude
          ]
        );
      }
    );
  }

  /*
  locate a subview of parent <view-content>,
  before this <view-content>, between <before> and <after>
  if successed, <view-content> will be updated to this subview
  lastest view_level will be parent <view-content>
  specially:
    <before> "" is begin of parent <view-content>
    <after> "" is before this <view-content>
  returns:
    newest <view-content>
  */
  previous(before, after){
    let begin_include;
    let end_exclude;
    
    end_exclude = this.#begin_include;
    this.expand();
    begin_include = this.#begin_include;
    
    this.#view_level.push(
      [this.#begin_include, this.#end_exclude]
    );
    
    this.#begin_include = begin_include;
    this.#end_exclude = end_exclude;
    
    return this.#subview(before, after, () => {});
  }

  /*
  locate a whole subview of parent <view-content>,
  after this <view-content>, between <before> and <after>
  if successed, <view-content> will be updated to this subview
  lastest view_level will be parent <view-content>
  specially:
    <before> "" is after this <view-content>
    <after> "" is end of parent <view-content>
  returns:
    newest <view-content>
  */
  next(before, after){
    let begin_include;
    let end_exclude;
    
    begin_include = this.#end_exclude;
    this.expand();
    end_exclude = this.#end_exclude;
    
    this.#view_level.push(
      [this.#begin_include, this.#end_exclude]
    );
    
    this.#begin_include = begin_include;
    this.#end_exclude = end_exclude;
    
    return this.#subview(before, after, () => {});
  }

  





  

  /*
  expand <view-content> to parent <view-content>, only if exist
  returns:
    newest <view-content>
  */
  expand(){
    if(this.#view_level.length === 0){
      throw new Error(
        "<view-content> is whole <content>"
      );
    }else{
      [this.#begin_include, this.#end_exclude] = this.#view_level.pop();
      return this.toString();
    }
  }
  
  /*
  reset <view-content> to whole <content>
  returns:
    newest <view-content>
  */
  reset(){
    this.#view_level = [];
    this.#begin_include = 0;
    this.#end_exclude = this.#content.length;
    return this.toString();
  }
  
  /*
  replace <view-content> with <new_content>,
  if successed, <view-content> will be updated to present <new_content>
  returns:
    newest <view-content>
  */
  replace(new_content){
    if(typeof(new_content) === "string"){
      let view_length = this.#end_exclude - this.#begin_include;
      let diff_length = new_content.length - view_length;

      this.#view_level = this.#view_level.map(
        ([begin_include, end_exclude]) =>
          [begin_include, end_exclude + diff_length]
      );
      
      let begin_include = this.#begin_include;
      let end_exclude = this.#end_exclude + diff_length;
      
      this.#content =
        this.#content.slice(0, this.#begin_include)
        + new_content
        + this.#content.slice(this.#end_exclude, this.#content.length);
      
      this.#begin_include = begin_include;
      this.#end_exclude = end_exclude;

      return this.toString();
    }else{
      throw new Error(
        "edit.replace(new_content): requires new_content is string"
      );
    }
  }

  /*
   return <view-content>
  */
  toString(){
    return this.#content.slice(this.#begin_include,this.#end_exclude);
  }
  
  constructor(content){
    if(typeof(content) === "string"){
      this.#content = content;
      this.reset();
    }else{
      throw new Error(
        "new edit(content): requires content is string"
      );
    }
  }
}
