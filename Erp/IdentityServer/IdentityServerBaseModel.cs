using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.IdentityServer
{
    public class IdentityServerBaseModel
    {
        public string Event { get; set; }
        public object Data { get; set; }
    }
}
