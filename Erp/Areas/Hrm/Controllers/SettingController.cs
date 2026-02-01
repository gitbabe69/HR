using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using ErpSystem;
using Helper.MultiTenancy;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    public class SettingController : BaseController
    {
        private readonly HrmSettingRepo repo;
        private readonly HrmRepo hrmRepo;
        private readonly TenantContext _tenant;

        public SettingController(HrmSettingRepo _repo, HrmRepo _hrmRepo, SessionData sessionData, TenantContext tenant, HrmUtility permissionUtility):base(sessionData, permissionUtility, tenant)
        {
            repo = _repo;
            hrmRepo = _hrmRepo;
            _tenant = tenant;
        }
        #region General Setting

        //[CheckHrmPermission(Permission = EHrmPermission.Administrator)]
        //[CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public IActionResult GetGeneralSetting()
        {
            var generaldata = hrmRepo.GetGeneralSetting();
            var name = "/MultiUpload/";
            var applicationName = _tenant.Name;
            var path = name + applicationName;

            return Ok(new {data = generaldata,apppath=  path } );
        }
        [CheckHrmPermission(Permission = EHrmPermission.Administrator)]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        [HttpPost]
        public IActionResult PostGeneralSetting(GeneralSetting model, IFormFile image = null)
        {
            if (!(model.Id > 0 && image == null))
            {
                var appName = _tenant.Name;
                var fmodel = image.SaveFile(appName);
                if (fmodel != null)
                {
                    model.CompanyLogo = fmodel.FilePath;
                }
            }
            return Ok(hrmRepo.PostGeneralSetting(model));
        }

        #endregion

        #region Global Setting
        public IActionResult GetGlobalSetting()
        {
            return Ok(repo.GetGlobalSetting());
        }

        public IActionResult PostGlobalSetting(GlobalSettings model)
        {
            return Ok(repo.PostGlobalSetting(model));
        }
        #endregion

        #region Organization Structure
        public IActionResult GetOrganizationStructure()
        {
            return Ok(repo.GetOrganizationStructure());
        }

        public IActionResult PostOrganizationStructure(OrganizationStructure model)
        {
            return Ok(repo.PostOrganizationStructure(model));
        }
        public IActionResult DeleteOrganizationStructure(int id)
        {
            return Ok(repo.DeleteOrganizationStructure(id));
        }
        #endregion

        #region EmployeeOffice for Organisation Structure Table
        public IActionResult GetEmployeeOfficeForOrganizationStructureTable()
        {
            return Ok(repo.GetEmployeeOfficeForOrganizationStructureTable());
        }
        #endregion

    }
}
