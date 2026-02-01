using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Mvc.Filters;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.IdentityServer
{
    public class IdentityServerActionFilter : IActionFilter
    {
        public void OnActionExecuted(ActionExecutedContext context)
        {
        }

        public void OnActionExecuting(ActionExecutingContext context)
        {
            var actionDescriptor = context.ActionDescriptor as ControllerActionDescriptor;

            if (Utility.IsIdentityServerEnabled && 
                context.HttpContext.User != null && 
                context.HttpContext.User.Identity != null && 
                context.HttpContext.User.Identity.IsAuthenticated && 
                (actionDescriptor != null && !actionDescriptor.MethodInfo.GetCustomAttributes(true).Any(x => x.GetType().Equals(typeof(AllowAnonymousAttribute)))) &&
                !(context.Controller is Controllers.DataSyncController))
            {
                if (context.HttpContext.User.FindFirst("modules") == null ||
                    string.IsNullOrEmpty(context.HttpContext.User.FindFirst("modules").Value) ||
                    !context.HttpContext.User.FindFirst("modules").Value.Split(new string[] { "," }, StringSplitOptions.RemoveEmptyEntries).Any(x => x == "oas.hr")
                    )
                {
                    context.Result = new RedirectResult(Utility.IdentityServerEndpoint + "/account/accessdenied");
                    return;
                }
            }
        }
    }
}
