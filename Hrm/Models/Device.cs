using Helper;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace Hrm.Models
{
    public class Device
    {
        public int Id { get; set; }
        public int OfficeId { get; set; }
        public int LicenseNo { get; set; }
        public int DeviceType { get; set; }
        public string DeviceSerialNo { get; set; }
        public string DeviceIp { get; set; }
        public string Port { get; set; }
        public int DisplayOrder { get; set; }
        public string Remarks { get; set; }
        [NotMapped]
        public string OfficeName { get; set; }
        [NotMapped]
        public string DeviceName { get; set; }
    }
}
