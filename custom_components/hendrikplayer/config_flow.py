"""One-time setup of the shared HendrikPlayer integration."""

import probatio

from homeassistant.config_entries import ConfigFlow

from . import DOMAIN


class HendrikPlayerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Enable the player without requiring manual YAML."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        """Show the setup instructions and create the single shared entry."""
        self._async_abort_entries_match({})
        if user_input is None:
            return self.async_show_form(step_id="user", data_schema=probatio.Schema({}), last_step=True)
        return self.async_create_entry(title="HendrikPlayer", data={})
