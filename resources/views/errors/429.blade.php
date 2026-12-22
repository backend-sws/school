@extends('errors.layout')

@section('code', '429')
@section('badge', 'Error 429 • Too Many Requests')
@section('styled_code')
    4<span>2</span>9
@endsection
@section('title', 'Too Many Requests')
@section('message', 'You have sent too many requests in a short period. Please wait a few moments and try again.')
