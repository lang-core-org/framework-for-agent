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


  static #und_segmenter = new Intl.Segmenter('und');
  
  static #grapheme_list(src){
    return Array.from(
      edit.#und_segmenter.segment(src),
      ( {segment} ) => segment.normalize("NFC")
    );
  }

  /*
  return begin index of <sub> in <content> from <begin_include> to <end_exclude>
  return undefined if not found
  */
  #indexOf(sub, begin_include, end_exclude){
    let k = undefined;
    for(let i = begin_include; i <= end_exclude - sub.length; i = i + 1){
      k = i;
      for(let j = i; j < i + sub.length; j = j + 1){
        if(this.#content[j] !== sub[j - i]){
          k = undefined;
          break;
        }else{
          //pass
        }
      }

      if(k === undefined){
        //pass
      }else{
        break;
      }
    }

    return k;
  }

  #find_unique(sub, info, begin_include, end_exclude){
    let k = this.#indexOf(sub, begin_include, end_exclude);
    let where = `<content> from ${begin_include} (includes) to ${end_exclude} (excludes)`;
    if(k === undefined){
      throw new Error(
        `${info} not found in ${where}`
      );
    }else if(
      this.#indexOf(sub, k + 1, end_exclude) === undefined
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
  specially:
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
        before =  edit.#grapheme_list(before);
        begin_include = this.#find_unique(before, "<before>", parent_begin_include, parent_end_exclude) + before.length;
      }
      
      if(after === ""){
        end_exclude = parent_end_exclude;
      }else{
        after = edit.#grapheme_list(after);
        end_exclude = this.#find_unique(after, "<after>", begin_include, parent_end_exclude);
      }
      
      return [begin_include, end_exclude];
    }else{
      throw new Error(
        "edit.#subview(before, after): requires all params is string"
      );
    }
  }

  /*
  pop lastest view_level, only if exist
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
  if successed, <view-content> will be updated to this subview
  lastest view_level will be original <view-content>
  specially:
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
  replace <view-content> with <new_content>,
  if successed, <view-content> will be updated to present <new_content>
  returns:
    newest <view-content>
  */
  replace(new_content){
    if(typeof(new_content) === "string"){
      new_content =  edit.#grapheme_list(new_content);
      
      let view_length = this.#end_exclude - this.#begin_include;
      let diff_length = new_content.length - view_length;

      this.#view_level = this.#view_level.map(
        ([begin_include, end_exclude]) =>
          [begin_include, end_exclude + diff_length]
      );
      
      let begin_include = this.#begin_include;
      let end_exclude = this.#end_exclude + diff_length;
      
      let result = new Array(this.#content.length + diff_length);
      for(let i = 0; i < this.#begin_include; i = i + 1){
        result[i] = this.#content[i];
      }
      for(let i = 0; i < new_content.length; i = i + 1){
        result[this.#begin_include + i] = new_content[i];
      }
      for(let i = this.#end_exclude; i < this.#content.length; i = i + 1){
        result[i + diff_length] = this.#content[i];
      }
      this.#content = result;
      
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
    return this.#content.slice(this.#begin_include,this.#end_exclude).join("");
  }
  
  constructor(content){
    if(typeof(content) === "string"){
      this.#content = edit.#grapheme_list(content);
      this.reset();
    }else{
      throw new Error(
        "new edit(content): requires content is string"
      );
    }
  }
}
