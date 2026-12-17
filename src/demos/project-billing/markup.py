"""Markup for the Contractor Billing demo (Contractor Desk). build.py calls markup().

The app content (role switcher, guided task, navigation, statement wizard, lists) is rendered by demo.js
through the shared SDA toolkit when the demo scrolls into view.
"""


def markup():
    return """<div class="demo-shell cb" id="demo-billing">
  <div class="demo-top"><span class="dots"><i></i><i></i><i></i></span><span class="app">Contractor Desk</span><span class="sim">Interactive simulation · sample data</span><span class="badge">Finance · AED</span></div>
  <div class="cb-roles"></div>
  <div class="cb-guide"></div>
  <div class="app-body">
    <nav class="app-nav cb-nav" role="tablist" aria-label="Contractor Desk sections"></nav>
    <div class="app-main cb-main" role="tabpanel" aria-label="Contractor Desk"><p class="cb-boot">Loading Contractor Desk…</p></div>
  </div>
  <p class="cb-live" aria-live="polite"></p>
</div>"""
