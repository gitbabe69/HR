using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class LogDataBLL
    {
        public int OfficeId { get; set; }
        public int OfficeDeviceId { get; set; }
        public string IpAddress { get; set; }
        public string EnrollNumber { get; set; }
        public int VerifyMode { get; set; }
        public int InOutMode { get; set; }
        public int dwYear { get; set; }
        public int dwMonth { get; set; }
        public int dwDay { get; set; }
        public int dwHour { get; set; }
        public int dwMinute { get; set; }
        public int dwSecond { get; set; }
        public int Workcode { get; set; }

        public List<LogDataBLL> LogDateList { get; set; }
    }
}
