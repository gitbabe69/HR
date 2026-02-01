using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    public class AnnouncementController : BaseController
    {
        private readonly HrmRepo repo;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        public AnnouncementController(HrmRepo _repo, SessionData sessionData, HrmUtility permissionUtility, TenantContext teanat) :base(sessionData, permissionUtility, teanat)
        {
            repo = _repo;
            _sessionData = sessionData;
            _tenant = teanat;
        }
        public IActionResult Index()
        {
            return View();
        }

        #region Ammounce/Notice
        public ActionResult GetEmployeeAnnouncementNotice()
        {
            return Ok(repo.GetEmployeeAnnouncementNotice(_sessionData.CurrentUser.Id));
        }
        public IActionResult GetAnnouncementNotice(int? id, int page = 1)
        {
            return Ok(repo.GetAnnouncementNotice(id, page));
        }       

        public IActionResult PostAnnouncementAndNoice(AnnouncementAndNotice model) 
        {
            return Ok(repo.PostAnnouncementAndNoice(model));
        }

        public IActionResult DeleteAnnouncementNotice(int id)
        {
            return Ok(repo.DeleteAnnouncementNotice(id));
        }
        #endregion

        #region Thought
        public IActionResult GetThought(int? id, int page = 1)
        {
            return Ok(repo.GetThought(id, page));
        }
        public IActionResult PostThought(Thought model)
        {
            return Ok(repo.PostThought(model));
        }
        public IActionResult DeleteThought(int id)
        {
            return Ok(repo.DeleteThought(id));
        }
        #endregion
    }
}