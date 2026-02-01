using Helper;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
   public class FiscalYear
    {

     public int Id { get; set; }
        [TitleCase]
        public string Name { get; set; }
        [NotMapped]
        public string Start { get; set; }
        [NotMapped]
        public string End { get; set; }
        public bool IsActive { get; set; }

    }
}
