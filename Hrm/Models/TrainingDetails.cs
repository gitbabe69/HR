using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Hrm.Models
{
    public class TrainingDetails
    {
        public int Id { get; set; }
        public int TrainingId { get; set; }
        public string Name { get; set; }
        public int GenderId { get; set; }
        public string Designation { get; set; }
        public string Address { get; set; }
        public int DistrictId { get; set; }
        public string Source { get; set; }        
    }
}
