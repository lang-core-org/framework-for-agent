/*framework by me, cowork with Gemini, Claude*/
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

  #find_unique(sub, info, begin_include, end_exclude){
    let k = this.#content.indexOf(sub, begin_include);
    let is_exist = (t) => begin_include <= t && t + sub.length <= end_exclude;
    let where = `<content> from ${begin_include} (includes) to ${end_exclude} (excludes)`;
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
  <parent-view-content>: <content> from <parent_begin_include> to <parent_end_exclude>
  locate a subview of <parent-view-content> between <before> and <after>
  note:
    <before> "" is begin of <parent-view-content>
    <after> "" is end of <parent-view-content>
  returns:
    [<subview_begin_include>, <subview_end_exclude>]
  */
  #subview(before, after, parent_begin_include, parent_end_exclude){
    if(
      typeof(before) === "string"
      && typeof(after) === "string"
    ){
      let begin_include;
      let end_exclude;
      
      if(before === ""){
        begin_include = parent_begin_include;
      }else{
        begin_include = this.#find_unique(before, "<before>", parent_begin_include, parent_end_exclude) + before.length;
      }
      
      if(after === ""){
        end_exclude = parent_end_exclude;
      }else{
        end_exclude = this.#find_unique(after, "<after>", begin_include, parent_end_exclude);
      }
      
      return [begin_include, end_exclude];
    }else{
      throw new TypeError(
        "edit.#subview(before, after): requires all params is string"
      );
    }
  }

  /*
  pop latest view_level, only if exist
  returns:
    [<lastest_begin_include>, <lastest_end_exclude>]
  */
  #lastest_view_level(){
    if(this.#view_level.length === 0){
      throw new Error(
        "<view-content> is whole <content>"
      );
    }else{
      return this.#view_level.pop();
    }
  }
  
  /*
  locate a subview of <view-content> between <before> and <after>,
  if succeed, <view-content> will be updated to this subview
  latest view_level will be original <view-content>
  note:
    <before> "" is begin of <view-content>
    <after> "" is end of <view-content>
  returns:
    newest <view-content>
  */
  locate(before, after){
    let [begin_include, end_exclude] = this.#subview(
      before,
      after,
      this.#begin_include,
      this.#end_exclude
    );

    this.#view_level.push(
      [
        this.#begin_include,
        this.#end_exclude
      ]
    );
    
    this.#begin_include = begin_include;
    this.#end_exclude = end_exclude;

    return this.toString();
  }

  /*
  locate a subview of parent <view-content>,
  before this <view-content>, between <before> and <after>
  if succeed, <view-content> will be updated to this subview
  latest view_level will be parent <view-content>
  note:
    <before> "" is begin of parent <view-content>
    <after> "" is before this <view-content>
  returns:
    newest <view-content>
  */
  previous(before, after){
    let begin_include;
    let end_exclude;
    
    end_exclude = this.#begin_include;
    let [parent_begin_include, parent_end_exclude] = this.#lastest_view_level();
    begin_include = parent_begin_include;
    
    this.#view_level.push(
      [parent_begin_include, parent_end_exclude]
    );

    [begin_include, end_exclude] = this.#subview(
      before,
      after,
      begin_include,
      end_exclude
    );
    
    this.#begin_include = begin_include;
    this.#end_exclude = end_exclude;
    
    return this.toString();
  }

  /*
  locate a subview of parent <view-content>,
  after this <view-content>, between <before> and <after>
  if succeed, <view-content> will be updated to this subview
  latest view_level will be parent <view-content>
  note:
    <before> "" is after this <view-content>
    <after> "" is end of parent <view-content>
  returns:
    newest <view-content>
  */
  next(before, after){
    let begin_include;
    let end_exclude;
    
    begin_include = this.#end_exclude;
    let [parent_begin_include, parent_end_exclude] = this.#lastest_view_level();
    end_exclude = parent_end_exclude;
    
    this.#view_level.push(
      [parent_begin_include, parent_end_exclude]
    );

    [begin_include, end_exclude] = this.#subview(
      before,
      after,
      begin_include,
      end_exclude
    );
    
    this.#begin_include = begin_include;
    this.#end_exclude = end_exclude;
    
    return this.toString();
  }
  
  /*
  expand <view-content> to parent <view-content>, only if exist
  returns:
    newest <view-content>
  */
  expand(){
    [this.#begin_include, this.#end_exclude] = this.#lastest_view_level();
    return this.toString();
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
  emplace <view-content> with <new_content>,
  if successed, <view-content> will be updated to present <new_content>
  returns:
    newest <view-content>
  */
  emplace(new_content){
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
      throw new TypeError(
        "edit.emplace(new_content): requires new_content is string"
      );
    }
  }

  /*
  replace unique non-empty <old_str> in <view-content> to <new_str>
  if successed, <view-content> will be changed
  returns:
    newest <view-content>
  */
  replace(old_str, new_str){
    if(
      typeof(old_str) === "string"
      && typeof(new_str) === "string"
    ){
      if(old_str === ""){
        throw new Error("<old_str> can not be empty");
      }else{
        let k = this.#find_unique(
          old_str,
          "<old_str>",
          this.#begin_include,
          this.#end_exclude
        );
        
        this.#view_level.push(
          [
            this.#begin_include,
            this.#end_exclude
          ]
        );
        
        this.#begin_include = k;
        this.#end_exclude = k + old_str.length;
        
        this.emplace(new_str);
        
        return this.expand();
      } 
    }else{
      throw new TypeError(
        "edit.replace(old_str, new_str): requires all params is string"
      );
    }
  }
  
  /*
  check <view-content> via regexp under mode gv
  returns:
  [
     {
        "this_matched": <this matched whole text>,
        "variable": {<named group>: <matched value>, ...}
    }, ...
  ]
  */
  match(regexp){
    if(typeof(regexp) === "string"){
      regexp = new RegExp(regexp, "gv");
      let match_result = [];
      for(let matched of this.toString().matchAll(regexp)){
        match_result.push(
          {
            "this_matched": matched[0],
            "variable": matched.groups ?? {}
          }
        );
      }
      return match_result;
    }else{
      throw new TypeError(
        "edit.match(regexp): requires regexp is string"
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
      throw new TypeError(
        "new edit(content): requires content is string"
      );
    }
  }
}
