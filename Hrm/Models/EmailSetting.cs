using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class EmailSetting
    {
        public int Id { get; set; }
        public string SMTP { get; set; }
        public int SMTPPort { get; set; }
        public string SMTPSender { get; set; }
        public string SMTPPassword { get; set; }
        public string SMTPSenderDisplayName { get; set; }   
    }
}
