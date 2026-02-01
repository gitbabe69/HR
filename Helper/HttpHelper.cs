using Microsoft.AspNetCore.Hosting;
using System;
using System.Collections.Generic;
using System.Text;

namespace Helper
{
    public class HttpHelper
    {
        public static string ServerPath
        {
            get
            {
                IHostingEnvironment env = DI.Instance.Resolve<IHostingEnvironment>();
                return env.ContentRootPath;
            }
        }
    }
}
