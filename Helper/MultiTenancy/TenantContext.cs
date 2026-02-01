using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Helper.MultiTenancy
{
    public class TenantContext
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Domain { get; set; }
        public string Application { get; set; }
        public  string ConnectionString { get; set; }
        public string OfficeUrl { get; set; }
        public string AutopushApi { get; set; }
        public bool PISVersionEnable { get; set; }
        public bool DcoumentApiEnable { get; set; }
        public bool IsLeaveApplPosting { get; set; }
        public string DocumentAPIUrl { get; set; }
        public string AmcApiUrl { get; set; }
        public string AmcClient_Id { get; set; }
        public string Amclogpath { get; set; }

    }
}
