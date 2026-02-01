using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Hrm.Models
{
    public class OfficeDevice
    {
        public int Id { get; set; }
        public string OfficeName { get; set; }
        public string DeviceOfficeUrl { get; set; }
        public string DeviceSerialNo { get; set; }
        public string Remarks { get; set; }



    }
}
