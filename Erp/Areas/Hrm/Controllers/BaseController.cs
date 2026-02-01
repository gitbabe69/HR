using DevExpress.Xpo;
using ErpSystem;
using Helper.MultiTenancy;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Erp.Areas.Hrm.Controllers
{
    public class BaseController : Controller
    {
        private SessionData _sessionData;
        private HrmUtility _permissionUtility;
        private TenantContext _teanant;

        public BaseController(SessionData sessionData, HrmUtility permissionUtility, TenantContext teanat)
        {
            _sessionData = sessionData;
            _permissionUtility = permissionUtility;
            _teanant = teanat;
        }

        public override void OnActionExecuted(ActionExecutedContext context)
        {
            base.OnActionExecuted(context); // Always call The Base Implementation
            
            ViewBag.CurrentUser =  _sessionData.CurrentUser;
            ViewBag.Sessiondata = _sessionData;
            ViewBag.TenantName = _teanant.Name;
            ViewBag.GeneralSetup = _sessionData.GeneralLogInTitle;
            ViewBag.IsDocumentApiEnabled = _teanant.DcoumentApiEnable;
            ViewBag.IsLeavePostingEnabled = _teanant.IsLeaveApplPosting;
            ViewBag.PeremissionUtils = _permissionUtility;
        }


    }
}
