using System.ComponentModel.DataAnnotations;

namespace ErpSystem
{
    public class LoginModel
    {
        [Required]
        [Display(Name = "Username or Email")]
        public string UserName { get; set; }
        [Required]
        [Helper.IncludeWhitespace]
        public string Password { get; set; }
        [Display(Name = "Remember me?")]
        public bool RememberMe { get; set; }
    }
}
