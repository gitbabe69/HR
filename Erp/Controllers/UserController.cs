using Erp.Areas.Hrm;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Security.Claims;

namespace Erp.Controllers
{
    [Authorize]
    public class UserController : BaseController
    {
        private readonly SystemUser systemUser;
        private readonly PasswordResetLogRepo passwordResetLogRepo;
        private readonly NotificationService notificationService;
        private readonly SessionData _sessiondata;
        private readonly TenantContext _tenant;
        public UserController(SystemUser _systeUser, PasswordResetLogRepo _passwordResetLog,TenantContext tenant, NotificationService _notificationService, SessionData sessionData, HrmUtility permissionUtility) :base(sessionData, permissionUtility, tenant)
        {
            systemUser = _systeUser;
            passwordResetLogRepo = _passwordResetLog;
            notificationService = _notificationService;
            _sessiondata = sessionData;
            _tenant = tenant;
          
        }

        [AllowAnonymous]
        public IActionResult Login(string id)
        {
            var user = ValidateToken(id);
            ViewBag.Office = _sessiondata.CurrentOffice;
            if (user == null)
            {
                return PartialView();
            }
            else
            {
                AddCredential(user);
                return RedirectToAction("index", "home", new { Area = "hrm" });
            }
        }

        private UserInfo ValidateToken(string token)
        {
            if (string.IsNullOrEmpty(token))
            {
                return null;
            }

            try
            {
                string plainText = StringCipher.Decrypt(token, Utility.CipherPassPhrage);
                string[] data = plainText.Split('~');
                var userName = data[0];
                var tokenCreatedDate = Convert.ToDateTime(data[1]);
                if (tokenCreatedDate.AddHours(48) < DateTime.Now) //expired
                {
                    return null;
                }

                var user = DI.Instance.Resolve<ErpSystem.SystemUser>().GetUser(userName);
                if(user != null)
                    HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
                return user;
            }
            catch
            {
                return null;
            }

        }

        [AllowAnonymous]
        [HttpPost]
        public IActionResult Login(LoginModel model)
        {
            var encSvc = new EncryptionService();
            var user = systemUser.GetUser(model.UserName);
            if (user == null)
            {
                TempData["error"] = "<strong>Oops! </strong> Invalid username or password!";
                return PartialView();
            }

            string pass = encSvc.CreatePasswordHash(model.Password, user.Salt);
            if (user.Password != pass)
            {
                TempData["error"] = "<strong>Oops! </strong> Invalid username or password!";
                return PartialView();
            }
            AddCredential(user);
            return RedirectToAction("index", "home", new {Area="hrm" });
        }

        private ClaimsPrincipal AddCredential(UserInfo user)
        {
            var principal = new ClaimsPrincipal();
            var claims = new List<Claim>{
                    new Claim("UserId", user.Id.ToString()),
                    new Claim("UserName", user.UserName),
                    new Claim(ClaimTypes.Role, user.IsAdmin ? "admin" : "user"),
                    new Claim(ClaimTypes.Name, user.UserName)
            };

            var userModules = systemUser.UserModules(user.Id);
            var officeModules = systemUser.OfficeModules();

            foreach (var m in userModules)
            {
                claims.Add(new Claim("UserModule", m.Name.ToLower()));
            }

            foreach(var m in officeModules)
            {
                claims.Add(new Claim("OfficeModule", m.Name.ToLower()));
            }

            principal.AddIdentity(new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme));
            HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, principal);
            return principal;
        }

        public IActionResult Modules()
        {
            var userModules = systemUser.UserModules(_sessiondata.CurrentUser.Id);
            if (userModules.Count == 1 && !_sessiondata.CurrentUser.IsStatic)
                return RedirectToAction("index", "home", new { area = userModules.FirstOrDefault().Area.ToLower() });
            return PartialView();
        }

        [AllowAnonymous]
        public IActionResult ForgotPassword()
        {
            var model = new ForgotPassword();
            ViewBag.Office = _sessiondata.CurrentOffice;
            return PartialView(model);
        }

        [AllowAnonymous]
        [HttpPost]
        public IActionResult ForgotPassword(ForgotPassword model)
        {
            var user = systemUser.GetUser(model.UserId);
            if (user == null)
            {
                TempData["error"] = "Unable to find your account.";
                return RedirectToAction("forgotpassword");
            }
            if (user.Email == null)
            {
                TempData["error"] = "No email address found for your account. Please ask to administrator.";
                return RedirectToAction("forgotpassword");
            }

            var guid = Guid.NewGuid().ToString().ToUpper();
            var passwordResetLog = new PasswordResetLog
            {
                UserId = user.Id,
                Date = DateTime.Now,
                Browser = UserAgent.ClientUserAgent,
                Device = UserAgent.ClientDevice,
                IPAddress = UserAgent.ClientIpAddress,
                Guid = guid
            };
            passwordResetLogRepo.AddRecord(passwordResetLog);

            string domain = Request.Scheme + "://" + Request.Host.Value;
            var body = $"Dear User, <br /> Your username is <b>{user.UserName}</b> <br/> <p>Please click on the following link to reset your password.</p>";
            body += $"<a href='{domain}/user/resetpassword/{guid}'>{domain}/user/resetpassword/{guid}</a>";
            body += "<br/><br/>";
            body += "Thank you. <br/>";

            notificationService.SendEmail(user.Email, "Forgot Password", body);
            var email = user.Email.Split('@').FirstOrDefault();
            email = email.Replace(email.Substring(0, email.Length - 3), "*".RepeateString(email.Length - 3)) + "@" + user.Email.Split('@').LastOrDefault();

            TempData["message"] = $"Login info sent to your email {email}! Please check your email.";
            return RedirectToAction("login", "user");
        }

        [AllowAnonymous]
        [HttpGet]
        public IActionResult ResetPassword(string id)
        {
            if (string.IsNullOrEmpty(id))
            {
                ViewBag.Message = "Invalid request";
                return PartialView();
            }

            var data = passwordResetLogRepo.GetLog(id);
            if (data != null)
            {
                if (DateTime.Now > data.Date.AddHours(48))
                {
                    ViewBag.Message = "Error, this link has expired.";
                }
                else if (data.IsUsed)
                {
                    ViewBag.Message = "Error, this link has already used.";
                }
                else
                {
                    var model = new ResetPassword
                    {
                        Token = id
                    };
                    return PartialView(model);
                }
            }
            ViewBag.Message = "Error, invalid verification link.";
            return PartialView();
        }

        [AllowAnonymous]
        [HttpPost]
        public ActionResult ResetPassword(ResetPassword model)
        {
            var data = passwordResetLogRepo.GetLog(model.Token);
            if (data != null)
            {
                if (DateTime.Now > data.Date.AddHours(48))
                {
                    HttpResponseWritingExtensions.WriteAsync(this.Response, "Error, this link has expired.");
                    return null;
                }
                else if (data.IsUsed)
                {
                    HttpResponseWritingExtensions.WriteAsync(this.Response, "Error, this link has already used.");
                    return null;
                }
                else
                {
                    var user = passwordResetLogRepo.GetUserByToken(model.Token);
                    if (user == null || !user.IsActive)
                    {
                        HttpResponseWritingExtensions.WriteAsync(this.Response, "Error, either your account has deactivated or invalid, please contact to administrator.");
                        return null;
                    }

                    var svc = new EncryptionService();
                    var salt = svc.CreateSaltKey(10);
                    user.Password = svc.CreatePasswordHash(model.ConfirmPassword, salt);
                    systemUser.ChangePassword(user.Id, salt, user.Password);

                    data.IsUsed = true;
                    data.ResetBrowser = UserAgent.ClientUserAgent;
                    data.ResetDevice = UserAgent.ClientDevice;
                    data.ResetIPAddress = UserAgent.ClientIpAddress;
                    data.UsedDate = DateTime.Now;
                    passwordResetLogRepo.Update(data);
                    AddCredential(user);
                    var userModules = systemUser.UserModules(user.Id);
                    if (userModules.Count == 1)
                        return RedirectToAction("index", "home", new { area = userModules.FirstOrDefault().Area.ToLower() });
                    return RedirectToAction("modules", "user");
                }
            }
            else
            {
                HttpResponseWritingExtensions.WriteAsync(this.Response, "Error, invalid verification token.");
                return null;
            }
        }

        [Authorize]
        public PartialViewResult ChangePassword()
        {
            var model = new ChangePassword();
            return PartialView(model);
        }

        [HttpPost]
        public JsonResult ChangePassword(ChangePassword model)
        {
            var svc = new EncryptionService();
            var user = systemUser.GetById(_sessiondata.CurrentUser.Id);
            var salt = user.Salt;
            var pwd = svc.CreatePasswordHash(model.OldPassword, salt);
            if (pwd != user.Password)
            {
                Response.StatusCode = (int)HttpStatusCode.SeeOther;
                return Json(new { message = "Current password not matched." });
            }

            if (ModelState.IsValid)
            {
                user.Password = svc.CreatePasswordHash(model.ConfirmPassword, salt);
                var result = systemUser.ChangePassword(user.Id, salt, user.Password);
                AddCredential(user);
                return Json(result);
            }
            Response.StatusCode = (int)HttpStatusCode.SeeOther;
            return Json(new { message = "Unable to change password." });
        }

        [HttpPost]
        public JsonResult UpdatePhoto(IFormFile image = null, bool isDeleted = false)
        {
            var TenantName = _tenant.Name;
            var user = systemUser.GetById(_sessiondata.CurrentUser.Id);
            //var user = SessionData.CurrentUser.Id;
            if (isDeleted || image != null)
            {
                user.Photo.DeleteFile();
                user.Photo = null;
            }
            var fmodel = image.SaveFile(TenantName);
            if (fmodel != null)
            {
                user.Photo = fmodel.FilePath;
            }
            if (image != null && fmodel == null)
            {
                Response.StatusCode = (int)HttpStatusCode.SeeOther;
                return Json(new { message = "[[[Unable to update profile image.]]]" });
            }
            var result = systemUser.UpdatePhoto(user.Id, user.Photo);
            return Json(result);
        }

        public IActionResult LogOff()
        {
            HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return RedirectToAction("login", "user");
        }

        [AllowAnonymous]
        public void LogoutFederationFrontChannel()
        {
            HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            var cookies = Request.Cookies?.Keys;

            if (cookies != null)
            {
                foreach (var key in cookies)
                {
                    Response.Cookies.Delete(key);
                }
            }
        }
    }
}