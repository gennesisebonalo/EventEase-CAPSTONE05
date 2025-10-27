<?php

namespace App\Http\Controllers;

use App\Models\Attendee;  // Assuming you have the Attendee model

class AttendeeController extends Controller
{
    public function index()
    {
        // Eager-load related user and event (with venue) data for richer display and fewer queries
        $attendees = Attendee::with(['user', 'event.venue'])->latest()->get();
        return view('attendees.index', compact('attendees'));
    }
}
