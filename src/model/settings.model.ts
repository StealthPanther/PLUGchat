import mongoose , { model, Schema } from "mongoose";

interface ISettings{
    ownerId:string
    businessName:string
    supportEmail:string
    knowledge:string
    botName?:string
    themeColor?:string
    requireEmail?:boolean
}

const settingsSchema=new Schema<ISettings>({
 ownerId:{
    type:String,
    required:true,
    unique:true
 },
  businessName:{
    type:String
 },
  supportEmail:{
    type:String
 },
  knowledge:{
    type:String
 },
  botName:{
    type:String,
    default:"AI Assistant"
  },
  themeColor:{
    type:String,
    default:"#000000"
  },
  requireEmail:{
    type:Boolean,
    default:false
  }

},{timestamps:true})

const Settings=mongoose.models.Settings || model("Settings",settingsSchema)
export default Settings