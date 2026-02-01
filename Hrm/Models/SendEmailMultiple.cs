using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class SendEmailMultiple
    {
        public int Id { get; set; }
        public string Email { get; set; }
        public string Subject { get; set; }
        public string Body { get; set; }        
        public string MobileNo { get; set; }
        public string Type { get; set; }
    }
}
