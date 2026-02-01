using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc.Filters;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.Filters
{
    public class SoftechERPGlobalFilter : IActionFilter
    {
        public void OnActionExecuted(ActionExecutedContext context)
        {
            if (!context.HttpContext.Request.Cookies.Any(x => x.Key == CookieRequestCultureProvider.DefaultCookieName))
            {
                context.HttpContext.Response.Cookies.Append(
                   CookieRequestCultureProvider.DefaultCookieName,
                   CookieRequestCultureProvider.MakeCookieValue(new RequestCulture("np")),
                   new CookieOptions { Expires = DateTimeOffset.UtcNow.AddYears(1) }
               );
            }
        }

        public void OnActionExecuting(ActionExecutingContext context)
        {
        }
    }
}
