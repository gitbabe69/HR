using Helper;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Data;
using System.Text;

namespace Hrm.Models
{
    public class SmsSetting
    {
        public string UserName { get; set; }
        public string Password { get; set; }
        public string URL { get; set; }
        public string From { get; set; }
        public string Token { get; set; }
        [NotMapped]
        public string ParameterTemplate { get; set; }
        
    }
    public class MobileNumberForSMS
    {
        public string MobileNo { get; set; }
    }
    public class SmsGroup
    {
        public int Id { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public int DisplayOrder { get; set; }
    }
    public class SmsGroupMember
    {
        public int Id { get; set; }
        public int SmsGroupId { get; set; }
        [NotMapped]
        public List<int> EmployeeId { get; set; }

    }
}
