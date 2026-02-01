using ErpSystem;
using Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.Routing;
using System;

namespace Hrm.Models
{
    public class CheckHrmPermission : AuthorizeAttribute, IAuthorizationFilter
    {
        public EHrmPermission Permission { get; set; }

        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var _sessionData = (SessionData)context.HttpContext.RequestServices.GetService(typeof(SessionData));
            var currentUser = _sessionData.CurrentUser;
            if (currentUser == null)
                return;
            var repo = (HrmRepo)context.HttpContext.RequestServices.GetService(typeof(HrmRepo));
            bool isAuthorized = currentUser.IsAdmin || repo.HasPermission(Permission);
            if (!isAuthorized && Permission ==  EHrmPermission.UserManagement)
            {
                var sysu = (SystemUser)context.HttpContext.RequestServices.GetService(typeof(SystemUser));
                isAuthorized = sysu.IsModuleAdmin(EModule.HRM, currentUser.Id);
            }

            if (!isAuthorized)
            {
                if (context.HttpContext.Request.IsAjaxRequest())
                {
                    UrlHelper helper = new UrlHelper(context);
                    context.Result = new JsonResult(new { redirectUrl = helper.Action("unauthorized", "home", new { area = "" }) });
                    return;
                }
                context.Result = new RedirectResult("~/home/unauthorized");
            }
        }
    }

    public static class HttpContextExtension
    {
        public static bool IsAjaxRequest(this HttpRequest request)
        {
            if (request == null)
            {
                throw new ArgumentNullException("request");
            }

            if (request.Headers != null)
            {
                return request.Headers["X-Requested-With"] == "XMLHttpRequest";
            }

            return false;
        }
    }

    public enum EHrmPermission
    {
        Administrator = 1,
        OfficeAdministrator = 2,
        EmployeeManagement = 3,
        UserManagement = 4,
        MasterDataSetting = 5,
        ReportManagement = 6,
        DepartmentAdministrator = 7,
        Download
    }
}
