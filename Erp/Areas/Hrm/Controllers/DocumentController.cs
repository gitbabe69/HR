using Erp.APIModel;
using Erp.APIModel.File;
using ErpSystem;
using Helper.MultiTenancy;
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
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DocumentController : BaseController
    {
        private DocumentAPIHelper _documentAPI;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        public DocumentController(DocumentAPIHelper documentAPI, SessionData sessionData, HrmUtility permissionUtility, TenantContext tenant) :base(sessionData, permissionUtility, tenant)
        {
            _documentAPI = documentAPI;
            _sessionData = sessionData;
            _tenant = tenant;
        }

        [HttpGet]
        [Route("fileTypes")]
        public IActionResult GetFileTypes(string formSubType)
        {
            var result = _documentAPI.GetFileTypes("HRM", "", true);
            return Ok(result);
        }

        [HttpGet]
        [Route("fileRecords")]
        public IActionResult GetFileRecord(string dataId, int fileTypeId)
        {
            var fileRecord = _documentAPI.GetFileRecords(dataId, fileTypeId);
            return Json(fileRecord);
        }

        [HttpPost]
        [Route("upload")]
        public IActionResult Upload()
        {
            var result = new UploadResult();
            try
            {
                if (!Request.Form.Files.Any())
                {
                    result.Message = "No Files Uploaded.";
                    return Ok(result);
                }

                var currentUser = _sessionData.CurrentUser;
                var dataId = Request.Form["dataId"].ToString();
                //var dtData = _applicationRepo.GetApplicationDocumentDataId(dataId, currentUser.Id).Result;

                foreach (var file in Request.Form.Files)
                {
                    var model = new FileUploadModel();

                    //model.CreatedBy = currentUser.Username + " (" + currentUser.Department + ")";
                    model.CreatedBy = currentUser.UserName;
                    model.DataId = dataId;
                    model.FileTypeId = Convert.ToInt32(Request.Form["fileTypeId"]);
                    model.File = file;

                    var apiResult = _documentAPI.UploadFile(model);
                    result.Results.Add(apiResult);
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                if (ex.Message == "Maximum request length exceeded.")
                    result.Message = "File Size exceed its limit. Maximum File Size is 6 MB.";
                else
                    result.Message = ex.Message;
            }

            return Json(result);
        }

        [Route("download")]
        public IActionResult Download(string fileId)
        {
            var fileRecord = _documentAPI.GetFileRecord(fileId);
            var stream = _documentAPI.DownloadFile(fileId, "");

            if (fileRecord == null)
            {
                return null;
            }
            return File(stream, fileRecord.FileMimeType);
        }

        [HttpDelete]
        [Route("removefile")]
        public IActionResult RemoveFile(string fileId)
        {
            var result = _documentAPI.RemoveFile(fileId);
            return Json(result);
        }

        //[HttpGet]
        //[Route("getdocumentdataId")]
        //public async Task<IActionResult> GetDocumentDataId(int applicationId)
        //{
        //    var currentUser = SessionData.CurrentUser;
        //    var data = await _applicationRepo.GetApplicationDocumentDataId(applicationId, currentUser.Id);
        //    return Ok(data);
        //}

        //[HttpGet]
        //[Route("getuserdocumentdataId")]
        //public async Task<IActionResult> GetUserDocumentDataId(int userId)
        //{
        //    var data = await _applicationRepo.GetUserDocumentDataId(userId);
        //    return Ok(data);
        //}

        //[HttpPost]
        //[Route("validatedocument")]
        //public IActionResult ValidateDocument(FileValidationModel model)
        //{
        //    var result = DocumentAPIHelper.ValidateDocuments(model.ApplicationId);
        //    return Json(result);
        //}
    }
}
