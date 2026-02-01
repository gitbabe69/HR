using Erp.Areas.Hrm;
using Erp.Models;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;

namespace Erp.Controllers
{
    [Authorize]
    public class HomeController : Controller
    {
        private readonly SystemUser systemUser;
      
        private readonly SessionData _sessiondata;
        private readonly TenantContext _tenant;
        private readonly SMSHelper _smshelper;
        public HomeController(SystemUser _systemUser , SMSHelper sMSHelper) 
        {
            systemUser = _systemUser;
            _smshelper=  sMSHelper;
            //_sessiondata = sessionData;
            //_tenant = tenant;
        }

        public IActionResult UnAuthorized()
        {
            return PartialView();
        }

        public JsonResult DateMiti()
        {
            var model = new DateCollection().GetDates(1970, 2090);
            return Json(model, Utility.JsonSetting);
        }

        public IActionResult Index()
        {
            //var userModules = systemUser.UserModules(SessionData.CurrentUser.Id);
            //return RedirectToAction("index", "home", new { area = userModules.FirstOrDefault().Area.ToLower() });

            return RedirectToAction("index", "home", new { area = "hrm" });

            //if (userModules.Count == 1 && !SessionData.CurrentUser.IsStatic)
            //    return RedirectToAction("index", "home", new { area = userModules.FirstOrDefault().Area.ToLower() });
            //return RedirectToAction("modules", "user");
        }

        [AllowAnonymous]
        public IActionResult SetCulture(string id = "np", string returnUrl = "")
        {
            string culture = id;
            Response.Cookies.Append(
               CookieRequestCultureProvider.DefaultCookieName,
               CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture)),
               new CookieOptions { Expires = DateTimeOffset.UtcNow.AddYears(1) }
           );

            if (!string.IsNullOrEmpty(returnUrl))
            {
                return Redirect(returnUrl);
            }
            return RedirectToAction("index", "home", new { area = "hrm" });
        }

        public IActionResult TestSMS(string to, string text)
        {
            var resp = _smshelper.TestSMS(to, text);
            return Ok(resp);
        }
    }
}
