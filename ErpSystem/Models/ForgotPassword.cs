using System.ComponentModel.DataAnnotations;

namespace ErpSystem
{
    public class ForgotPassword
    {
        [Required(ErrorMessage = "Please enter {0}.")]
        [Display(Name = "Username or Email")]
        public string UserId { get; set; }
    }
}
