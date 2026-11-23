import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../../services/match_communication.dart';
import '../../services/room_gateway.dart';
import '../../services/social_session.dart';

class MatchChatSheet extends StatefulWidget {
  const MatchChatSheet({super.key,required this.social,required this.room,required this.actionId});
  final SocialSession social;
  final RoomSession room;
  final String Function() actionId;
  @override State<MatchChatSheet> createState()=>_MatchChatSheetState();
}
class _MatchChatSheetState extends State<MatchChatSheet> {
  final text=TextEditingController();
  Timer? poll;
  SocialSession get social=>widget.social;
  @override void initState(){super.initState();social.addListener(changed);social.loadChat();poll=Timer.periodic(const Duration(seconds:2),(_)=>social.loadChat());}
  void changed(){if(mounted){setState((){});}}
  @override void dispose(){poll?.cancel();social.removeListener(changed);text.dispose();super.dispose();}
  String name(String id){for(final member in widget.room.snapshot.members){if(member.id==id){return member.username;}}return 'Player';}
  Future<void> report(ChatMessage message) async {
    String category='Abusive chat';
    final approved=await showDialog<bool>(context:context,builder:(context)=>StatefulBuilder(builder:(context,setDialogState)=>AlertDialog(
      title:const Text('Report message'),content:DropdownButtonFormField<String>(initialValue:category,
        decoration:const InputDecoration(labelText:'Category'),items:[for(final value in ['Abusive chat','Spam','Cheating (suspected)','Other'])
          DropdownMenuItem(value:value,child:Text(value))],onChanged:(value)=>setDialogState(()=>category=value!)),
      actions:[TextButton(onPressed:()=>Navigator.pop(context,false),child:const Text('Cancel')),
        FilledButton(onPressed:()=>Navigator.pop(context,true),child:const Text('Submit Report'))])));
    if(approved==true){await social.report(message,category,widget.actionId());}
  }
  Future<void> block(ChatMessage message) async {
    final approved=await showDialog<bool>(context:context,builder:(context)=>AlertDialog(
      title:Text('Block ${name(message.senderId)}?'),content:const Text('Their match messages and voice will be hidden. Gameplay and teams stay the same.'),
      actions:[TextButton(onPressed:()=>Navigator.pop(context,false),child:const Text('Cancel')),
        FilledButton(onPressed:()=>Navigator.pop(context,true),child:const Text('Block Player'))]));
    if(approved==true){await social.block(message.senderId);}
  }
  @override Widget build(BuildContext context)=>SafeArea(child:Padding(
    padding:EdgeInsets.fromLTRB(16,0,16,MediaQuery.viewInsetsOf(context).bottom+16),
    child:SizedBox(height:MediaQuery.sizeOf(context).height*.55,child:Column(children:[
      Row(children:[Expanded(child:Text('Match Chat',style:Theme.of(context).textTheme.titleLarge)),
        IconButton(onPressed:()=>Navigator.pop(context),tooltip:'Close Match Chat',icon:const Icon(Icons.close))]),
      Expanded(child:social.messages.isEmpty?const Center(child:Text('No messages yet.')):ListView.builder(
        itemCount:social.messages.length,itemBuilder:(context,index){
          final message=social.messages[index];
          return ListTile(contentPadding:const EdgeInsets.symmetric(horizontal:4,vertical:2),
            title:Text(name(message.senderId),style:const TextStyle(fontWeight:FontWeight.w700,fontSize:14)),
            subtitle:Text(message.text,style:const TextStyle(fontSize:16)),
            trailing:message.senderId==widget.room.gateway.userId?null:PopupMenuButton<String>(tooltip:'Message actions',
              onSelected:(value){if(value=='report'){report(message);}else{block(message);}},
              itemBuilder:(_)=>const[PopupMenuItem(value:'report',child:Text('Report')),
                PopupMenuItem(value:'block',child:Text('Block Player'))]));
        })),
      if(social.notice!=null)Padding(padding:const EdgeInsets.only(bottom:8),child:Text(social.notice!,style:const TextStyle(fontSize:13))),
      Row(crossAxisAlignment:CrossAxisAlignment.start,children:[Expanded(child:TextField(controller:text,maxLength:280,
        minLines:1,maxLines:3,decoration:const InputDecoration(labelText:'Message',helperText:'No links • One message per 2 seconds'))),
        const SizedBox(width:8),IconButton.filled(onPressed:social.chatBusy?null:()async{
          if(await social.send(text.text,widget.actionId())){text.clear();}
        },tooltip:'Send message',icon:const Icon(Icons.send))]),
    ]))));
}
