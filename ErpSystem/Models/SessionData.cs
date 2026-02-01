using Helper;
using Microsoft.AspNetCore.Http;
using System.Linq;

namespace ErpSystem
{
    public  class SessionData
    {
        private IHttpContextAccessor _contextAccessor;
        private AppConfig _appConfig;
        private SystemUser _sysUser;
        private RunningOffice _RunnOfice;


        public SessionData(IHttpContextAccessor contextAccessor, AppConfig appConfig,  SystemUser sysUser, RunningOffice runningoffice) {
            _contextAccessor = contextAccessor;
            _appConfig = appConfig;
            _sysUser =  sysUser;
            _RunnOfice = runningoffice;
        }
        public LoginUser CurrentUser
        {
            get
            {
                var context = _contextAccessor.HttpContext;
                //        var context = DI.Instance.Resolve<IHttpContextAccessor>().HttpContext;
                //var sysUser = DI.Instance.Resolve<SystemUser>();
                string username = string.Empty;

                username = context.User.Identity.Name;
                return string.IsNullOrEmpty(username) ? null : _sysUser.GetLoginUser(username);
            }
        }

        public bool UserHasModule(EModule module)
        {
            //var u = DI.Instance.Resolve<SystemUser>();
            //return u.UserModules(CurrentUser.Id).Any(x => x.Name == module.ToString());
            return _sysUser.UserModules(CurrentUser.Id).Any(x => x.Name == module.ToString());

        }

        public  RunningOffice CurrentOffice
        {
            get
            {
                //return DI.Instance.Resolve<RunningOffice>().Get();
                return _RunnOfice.Get();

            }
        }
        public  GeneralLogInSetup GeneralLogInTitle
        {
            get
            {
                //var repo = DI.Instance.Resolve<SystemUser>();
                //return repo.GetGeneralLogInSetup();
                return _sysUser.GetGeneralLogInSetup();

            }
        }
        public class GeneralLogInSetup
        {
            public string ProductName { get; set; }
            public string ProductNameNp { get; set; }
            public string Title { get; set; }
            public string SubTitle1 { get; set; }
            public string SubTitle2 { get; set; }
            public string Footer { get; set; }
            public string CompanyLogo { get; set; }
        }

    }
}
