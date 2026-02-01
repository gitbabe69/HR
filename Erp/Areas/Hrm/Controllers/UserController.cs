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
    public class UserController : BaseController
    {
        private readonly SystemUser systemUser;
        private readonly HrmRepo repo;
        private readonly ModuleUser moduleUser;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        public UserController(SystemUser _systeUser, HrmRepo _repo, ModuleUser _moduleUser, TenantContext tenant,
            SessionData sessionData,
            HrmUtility permissionUtility
            ):base(sessionData, permissionUtility, tenant)
        {
            systemUser = _systeUser;
            repo = _repo;
            moduleUser = _moduleUser;
            _sessionData = sessionData;
            _tenant = tenant;
        }
        [HttpPost]
        public IActionResult IsStaticUser()
        {
            return Ok(_sessionData.CurrentUser.IsStatic);
        }
        [HttpPost]
        public IActionResult GetCurrentUserOffice()
        {
            return Ok(repo.GetCurrentUserOffice());
        }

        public JsonResult GetPermission(int? userId)
        {
            return Json(repo.GetPermission(userId), Utility.JsonSetting);
        }

        public IActionResult GetPermissions()
        {
            return Ok(repo.GetPermissions(_sessionData.CurrentUser.Id));
        }

        [HttpPost]
        //[CheckHrmPermission(Permission = EHrmPermission.Administrator)]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public JsonResult SavePermission(int userId, int permissionId, bool isSelected)
        {
            var result = repo.SavePermission(userId, permissionId, isSelected);
            return Json(result);
        }

        public JsonResult ModuleUser(bool selected = false)
        {
            var result = moduleUser.Get(EModule.HRM, selected);
            return Json(result, Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public JsonResult GrantRevoke(int[] id)
        {
            var result = repo.GrantAndRevoke(EModule.HRM, id);
            return Json(result);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public object ChangePassword(int id, string newPassword, string confirmPassword)
        {
            var svc = new EncryptionService();
            newPassword = newPassword.Trim();
            confirmPassword = confirmPassword.Trim();
            if (newPassword != confirmPassword)
            {
                return new DbResponse { HasError = true, Message = "Password and Confirm Password Doesn't Matched." };
            }
            else
            {
                var salt = svc.CreateSaltKey(32);
                var Password = svc.CreatePasswordHash(confirmPassword, salt);
                var result = systemUser.ChangePassword(id, salt, Password);
                return Json(result);
            }

        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public object ChangeUsername(int id, string username)
        {
            return Json(repo.ChangeUsername(id, username));
        }

        public IActionResult GetAuthorizedOffice(int id)
        {
            return Ok(repo.GetAuthorizedOffice(id));
        }
        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public IActionResult ChangeAuthorizedOffice(int id, List<int> authorizedOffice)
        {
            return Ok(repo.ChangeAuthorizedOffice(id, authorizedOffice));
        }

    }
}