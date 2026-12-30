<?php
require 'includes/core.php'; if (posted()) { $_SESSION = []; session_regenerate_id(true); flash('You’re signed out.'); } go('login.php');
