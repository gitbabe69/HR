using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ErpSystem;
using Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Erp.Areas.Admin.Controllers
{
    [Area("admin")]
    [Authorize(Roles ="admin")]
    public class HomeController : Controller
    {
        private readonly Module module;
        public HomeController(Module _module)
        {
            module = _module;
        }
        public IActionResult Index()
        {
            return View();
        }

        public JsonResult GetModuleAdmin()
        {
            return Json(module.GetModuleAdmin(), Utility.JsonSetting);
        }

        public JsonResult SetModuleAdmin(int moduleId, int? employeeId)
        {
            var response = module.SetModuleAdmin(moduleId, employeeId);
            return Json(response);
        }

        public IActionResult UnAuthorized()
        {
            return PartialView();
        }

    }
}