using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;

namespace Erp.Hubs
{
    public class NotificationHub : Hub
    {
        //public override Task OnConnectedAsync()
        //{
        //    Groups.AddToGroupAsync(Context.ConnectionId, Context.User.Claims.FirstOrDefault(x => x.Type == "UserName").Value);
        //    return base.OnConnectedAsync();
        //}
        //public async Task SendMessage(string user = "", string message = "AAyo hai")
        //{
        //    //await Clients.All.SendAsync("ReceiveMessage", user, message);  
        //    //await Clients.All.SendAsync("ReceiveMessage", Groups, message);
        //    await Clients.Group("Sandip Dhakal").SendAsync("ReceiveMessage", Groups, message);
        //}
    }
}
