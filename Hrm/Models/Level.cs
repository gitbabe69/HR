using Helper;

namespace Hrm.Models
{
    public class Level
    {
        public int Id { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public int DisplayOrder { get; set; }
        public string Alias { get; set; }
    }
}
