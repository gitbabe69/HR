using Helper;
using Hrm;
using Hrm.Models;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.Areas.Hrm
{
    public  class HrmUtility
    {
        private readonly HrmRepo repo;
        public HrmUtility(HrmRepo repo)
        {
            this.repo = repo;
        }
        public  bool HasPermission(params EHrmPermission[] permissions)
        {
            //var repo = DI.Instance.Resolve<HrmRepo>();
            return repo.HasPermissions(permissions);
        }
        public  bool HasPermission(string permissions)
        {
            //var repo = DI.Instance.Resolve<HrmRepo>();
            return repo.HasPermissions(permissions);
        }
    }
}
