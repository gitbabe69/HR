using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;

namespace Erp.Controllers
{
    public class LocaleController : Controller
    {
        private readonly IStringLocalizer<SharedResources> _localizer;

        public LocaleController(IStringLocalizer<SharedResources> localizer)
        {
            _localizer = localizer;
        }

        public IActionResult Index()
        {
            var data = _localizer.GetAllStrings();
            return Ok(data);
        }
    }
}
