terraform {
  required_version = ">= 1.5, < 2.0"
}

locals {
  targets = { dev = "out/dev", prod = "out/prod" }
}

resource "terraform_data" "job" {
  for_each = local.targets
  input = {
    environment = each.key
    destination = each.value
    artifact    = "farol:1.0"
    identity    = "runner-${each.key}"
  }
  lifecycle {
    precondition {
      condition     = each.value == "out/${each.key}"
      error_message = "Each job needs its own destination."
    }
  }
}
